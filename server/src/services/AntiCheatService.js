// 防作弊服务
class AntiCheatService {
  constructor() {
    this.playerStates = new Map(); // 玩家状态缓存
    this.actionHistory = new Map(); // 操作历史记录
    this.suspiciousPlayers = new Set(); // 可疑玩家列表
  }

  // 验证玩家操作
  validateAction(userId, action, gameState) {
    const playerState = this.getPlayerState(userId);
    
    // 1. 验证操作频率
    if (!this.validateActionFrequency(userId, action)) {
      return { valid: false, reason: '操作频率异常' };
    }

    // 2. 验证资源操作
    if (action.type === 'recruit' || action.type === 'deploy') {
      if (!this.validateResourceAction(userId, action, gameState)) {
        return { valid: false, reason: '资源操作不合法' };
      }
    }

    // 3. 验证合成操作
    if (action.type === 'merge') {
      if (!this.validateMergeAction(userId, action, gameState)) {
        return { valid: false, reason: '合成操作不合法' };
      }
    }

    // 4. 更新玩家状态
    this.updatePlayerState(userId, action, gameState);

    return { valid: true };
  }

  // 验证操作频率
  validateActionFrequency(userId, action) {
    const now = Date.now();
    const history = this.actionHistory.get(userId) || [];
    
    // 清理1秒前的记录
    const recentActions = history.filter(t => now - t < 1000);
    
    // 1秒内最多10次操作
    if (recentActions.length >= 10) {
      console.warn(`[AntiCheat] 玩家 ${userId} 操作频率过高: ${recentActions.length}/s`);
      return false;
    }

    recentActions.push(now);
    this.actionHistory.set(userId, recentActions);

    return true;
  }

  // 验证资源操作
  validateResourceAction(userId, action, gameState) {
    const playerState = this.getPlayerState(userId);
    
    // 检查包子是否足够
    if (action.type === 'recruit') {
      const cost = this.calculateRecruitCost(gameState.recruitCount || 0);
      if ((playerState.baozi || 0) < cost) {
        console.warn(`[AntiCheat] 玩家 ${userId} 包子不足: 需要 ${cost}, 拥有 ${playerState.baozi}`);
        return false;
      }
    }

    // 检查部署位置
    if (action.type === 'deploy' && action.targetCellKey) {
      if (!this.isValidCell(gameState, action.targetCellKey)) {
        console.warn(`[AntiCheat] 玩家 ${userId} 部署位置不合法: ${action.targetCellKey}`);
        return false;
      }
    }

    return true;
  }

  // 验证合成操作
  validateMergeAction(userId, action, gameState) {
    const { sourceUnitId, targetUnitId } = action;
    
    // 检查单位是否存在
    const sourceUnit = gameState.units?.[sourceUnitId];
    const targetUnit = gameState.units?.[targetUnitId];
    
    if (!sourceUnit || !targetUnit) {
      console.warn(`[AntiCheat] 玩家 ${userId} 合成单位不存在`);
      return false;
    }

    // 检查是否可以合成
    if (sourceUnit.type !== targetUnit.type) {
      console.warn(`[AntiCheat] 玩家 ${userId} 合成类型不匹配`);
      return false;
    }

    // 检查等级（最高5级）
    if ((sourceUnit.level || 1) >= 5 || (targetUnit.level || 1) >= 5) {
      console.warn(`[AntiCheat] 玩家 ${userId} 合成超过最大等级`);
      return false;
    }

    return true;
  }

  // 计算征兵成本
  calculateRecruitCost(recruitCount) {
    const baseCost = 10;
    const increase = Math.floor(recruitCount / 5) * 2;
    return Math.min(baseCost + increase, 50);
  }

  // 验证格子是否合法
  isValidCell(gameState, cellKey) {
    const board = gameState.board;
    if (!board) return false;

    const [row, col] = cellKey.split('_').map(Number);
    
    // 检查边界
    if (row < 0 || row >= board.rows || col < 0 || col >= board.cols) {
      return false;
    }

    // 检查是否已解锁
    if (!board.unlocked.includes(cellKey)) {
      return false;
    }

    // 检查是否是路径
    if (board.pathCells.includes(cellKey)) {
      return false;
    }

    return true;
  }

  // 获取玩家状态
  getPlayerState(userId) {
    if (!this.playerStates.has(userId)) {
      this.playerStates.set(userId, {
        baozi: 0,
        lastActionTime: 0,
        actionCount: 0,
      });
    }
    return this.playerStates.get(userId);
  }

  // 更新玩家状态
  updatePlayerState(userId, action, gameState) {
    const playerState = this.getPlayerState(userId);
    
    // 更新包子数量
    if (action.type === 'recruit') {
      const cost = this.calculateRecruitCost(gameState.recruitCount || 0);
      playerState.baozi = (playerState.baozi || 0) - cost;
    }

    // 更新操作时间
    playerState.lastActionTime = Date.now();
    playerState.actionCount++;
  }

  // 同步玩家状态
  syncPlayerState(userId, gameState) {
    const playerState = this.getPlayerState(userId);
    playerState.baozi = gameState.baozi || 0;
  }

  // 标记可疑玩家
  markSuspicious(userId, reason) {
    this.suspiciousPlayers.add(userId);
    console.warn(`[AntiCheat] 玩家 ${userId} 被标记为可疑: ${reason}`);
  }

  // 检查是否可疑
  isSuspicious(userId) {
    return this.suspiciousPlayers.has(userId);
  }

  // 清理玩家数据
  cleanup(userId) {
    this.playerStates.delete(userId);
    this.actionHistory.delete(userId);
    this.suspiciousPlayers.delete(userId);
  }

  // 获取统计信息
  getStats() {
    return {
      trackedPlayers: this.playerStates.size,
      suspiciousPlayers: this.suspiciousPlayers.size,
      totalActions: Array.from(this.actionHistory.values())
        .reduce((sum, history) => sum + history.length, 0),
    };
  }
}

// 单例模式
let instance = null;

const getAntiCheatService = () => {
  if (!instance) {
    instance = new AntiCheatService();
  }
  return instance;
};

module.exports = { getAntiCheatService };
