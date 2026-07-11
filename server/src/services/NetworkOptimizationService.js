// 网络优化服务
class NetworkOptimizationService {
  constructor() {
    this.playerLatencies = new Map(); // 玩家延迟记录
    this.stateBuffers = new Map(); // 状态缓冲区
    this.snapshotInterval = 100; // 状态快照间隔（毫秒）
    this.maxBufferSize = 20; // 最大缓冲区大小
  }

  // 记录玩家延迟
  recordLatency(userId, latency) {
    if (!this.playerLatencies.has(userId)) {
      this.playerLatencies.set(userId, {
        latencies: [],
        average: 0,
        min: Infinity,
        max: 0,
      });
    }

    const data = this.playerLatencies.get(userId);
    data.latencies.push(latency);

    // 只保留最近50次记录
    if (data.latencies.length > 50) {
      data.latencies.shift();
    }

    // 计算平均值
    data.average = data.latencies.reduce((sum, val) => sum + val, 0) / data.latencies.length;
    data.min = Math.min(data.min, latency);
    data.max = Math.max(data.max, latency);
  }

  // 获取玩家延迟信息
  getLatencyInfo(userId) {
    return this.playerLatencies.get(userId) || null;
  }

  // 预测玩家状态（客户端预测）
  predictState(userId, action, currentState) {
    // 简单的状态预测
    const predictedState = { ...currentState };

    switch (action.type) {
      case 'recruit':
        predictedState.baozi = (predictedState.baozi || 0) - 10;
        break;
      case 'deploy':
        // 预测部署
        if (action.unitId && action.targetCellKey) {
          predictedState.units = predictedState.units || {};
          predictedState.units[action.unitId] = {
            ...predictedState.units[action.unitId],
            position: { type: 'board', cellKey: action.targetCellKey },
          };
        }
        break;
    }

    return predictedState;
  }

  // 创建状态快照
  createSnapshot(roomId, gameState) {
    if (!this.stateBuffers.has(roomId)) {
      this.stateBuffers.set(roomId, []);
    }

    const buffer = this.stateBuffers.get(roomId);
    const snapshot = {
      timestamp: Date.now(),
      state: this.compressState(gameState),
    };

    buffer.push(snapshot);

    // 限制缓冲区大小
    if (buffer.length > this.maxBufferSize) {
      buffer.shift();
    }

    return snapshot;
  }

  // 压缩状态（减少网络传输量）
  compressState(state) {
    // 只传输关键字段
    return {
      baozi: state.baozi,
      units: this.compressUnits(state.units),
      board: {
        cells: state.board?.cells || {},
        unlocked: state.board?.unlocked || [],
      },
      enemies: this.compressEnemies(state.enemies),
      waves: state.waves,
    };
  }

  // 压缩单位数据
  compressUnits(units) {
    if (!units) return {};

    const compressed = {};
    Object.keys(units).forEach(id => {
      const unit = units[id];
      compressed[id] = {
        id: unit.id,
        type: unit.type,
        level: unit.level || 1,
        hp: unit.hp,
        maxHp: unit.maxHp,
        position: unit.position,
      };
    });
    return compressed;
  }

  // 压缩敌人数据
  compressEnemies(enemies) {
    if (!enemies) return {};

    const compressed = {};
    Object.keys(enemies).forEach(id => {
      const enemy = enemies[id];
      compressed[id] = {
        id: enemy.id,
        type: enemy.type,
        hp: enemy.hp,
        maxHp: enemy.maxHp,
        position: enemy.position,
      };
    });
    return compressed;
  }

  // 获取最近的状态快照
  getRecentSnapshot(roomId, timestamp) {
    const buffer = this.stateBuffers.get(roomId);
    if (!buffer || buffer.length === 0) return null;

    // 找到最接近指定时间的快照
    let closest = buffer[0];
    let minDiff = Math.abs(closest.timestamp - timestamp);

    for (let i = 1; i < buffer.length; i++) {
      const diff = Math.abs(buffer[i].timestamp - timestamp);
      if (diff < minDiff) {
        minDiff = diff;
        closest = buffer[i];
      }
    }

    return closest;
  }

  // 插值计算（平滑状态过渡）
  interpolateState(fromState, toState, progress) {
    if (!fromState || !toState) return toState;

    const interpolated = { ...toState };

    // 插值包子数量
    if (fromState.baozi !== undefined && toState.baozi !== undefined) {
      interpolated.baozi = Math.round(
        fromState.baozi + (toState.baozi - fromState.baozi) * progress
      );
    }

    // 插值单位位置
    if (fromState.units && toState.units) {
      interpolated.units = { ...toState.units };
      Object.keys(toState.units).forEach(id => {
        if (fromState.units[id] && toState.units[id]) {
          // 如果位置相同，直接使用
          if (JSON.stringify(fromState.units[id].position) === 
              JSON.stringify(toState.units[id].position)) {
            interpolated.units[id] = toState.units[id];
          }
        }
      });
    }

    return interpolated;
  }

  // 计算延迟补偿
  calculateLatencyCompensation(userId) {
    const latencyInfo = this.getLatencyInfo(userId);
    if (!latencyInfo) return 0;

    // 使用平均延迟的一半作为补偿（假设往返延迟）
    return Math.floor(latencyInfo.average / 2);
  }

  // 优化消息发送（批量发送）
  batchMessages(messages, maxDelay = 50) {
    return new Promise((resolve) => {
      const batch = [];
      const startTime = Date.now();

      const checkBatch = () => {
        if (messages.length === 0 || Date.now() - startTime >= maxDelay) {
          resolve(batch);
          return;
        }

        const msg = messages.shift();
        if (msg) batch.push(msg);

        setTimeout(checkBatch, 10);
      };

      checkBatch();
    });
  }

  // 清理房间数据
  cleanupRoom(roomId) {
    this.stateBuffers.delete(roomId);
  }

  // 清理玩家数据
  cleanupPlayer(userId) {
    this.playerLatencies.delete(userId);
  }

  // 获取统计信息
  getStats() {
    const latencies = Array.from(this.playerLatencies.values());
    const avgLatency = latencies.length > 0
      ? latencies.reduce((sum, data) => sum + data.average, 0) / latencies.length
      : 0;

    return {
      trackedPlayers: this.playerLatencies.size,
      bufferedRooms: this.stateBuffers.size,
      averageLatency: Math.round(avgLatency),
    };
  }
}

// 单例模式
let instance = null;

const getNetworkOptimizationService = () => {
  if (!instance) {
    instance = new NetworkOptimizationService();
  }
  return instance;
};

module.exports = { getNetworkOptimizationService };
