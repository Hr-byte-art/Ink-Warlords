const Room = require('../models/Room');
const Battle = require('../models/Battle');
const RankRecord = require('../models/RankRecord');
const User = require('../models/User');
const { Op } = require('sequelize');

class MatchService {
  constructor() {
    this.queue = []; // 匹配队列: [{ userId, socketId, rank, score, joinedAt }]
    this.matchInterval = null;
    this.startMatchLoop();
  }

  // 加入匹配队列
  joinQueue(userId, socketId, rankRecord, onMatched) {
    // 检查是否已在队列中
    const existing = this.queue.find(p => p.userId === userId);
    if (existing) {
      console.log(`[Match] 用户 ${userId} 已在匹配队列中`);
      return;
    }

    const player = {
      userId,
      socketId,
      rank: rankRecord.rank,
      score: rankRecord.score,
      joinedAt: Date.now(),
      onMatched,
    };

    this.queue.push(player);
    console.log(`[Match] 用户 ${userId} 加入匹配队列，当前队列人数: ${this.queue.length}`);
  }

  // 离开匹配队列
  leaveQueue(userId) {
    this.queue = this.queue.filter(p => p.userId !== userId);
    console.log(`[Match] 用户 ${userId} 离开匹配队列`);
  }

  // 启动匹配循环
  startMatchLoop() {
    this.matchInterval = setInterval(() => {
      this.tryMatch();
    }, 2000); // 每2秒尝试匹配一次
  }

  // 停止匹配循环
  stopMatchLoop() {
    if (this.matchInterval) {
      clearInterval(this.matchInterval);
      this.matchInterval = null;
    }
  }

  // 尝试匹配
  async tryMatch() {
    if (this.queue.length < 2) return;

    const now = Date.now();
    const matched = new Set();

    // 按分数排序
    this.queue.sort((a, b) => a.score - b.score);

    for (let i = 0; i < this.queue.length - 1; i++) {
      if (matched.has(this.queue[i].userId)) continue;

      for (let j = i + 1; j < this.queue.length; j++) {
        if (matched.has(this.queue[j].userId)) continue;

        const player1 = this.queue[i];
        const player2 = this.queue[j];

        const scoreDiff = Math.abs(player1.score - player2.score);
        const waitTime = Math.min(
          now - player1.joinedAt,
          now - player2.joinedAt
        );

        // 动态匹配范围：等待越久，范围越宽
        const maxScoreDiff = 200 + (waitTime / 1000) * 50;

        if (scoreDiff <= maxScoreDiff) {
          await this.createMatch(player1, player2);
          matched.add(player1.userId);
          matched.add(player2.userId);
          break;
        }
      }
    }

    // 移除已匹配的玩家
    this.queue = this.queue.filter(p => !matched.has(p.userId));
  }

  // 创建对战房间
  async createMatch(player1, player2) {
    try {
      const room = await Room.create({
        type: 'quick',
        status: 'waiting',
        player1_id: player1.userId,
        player2_id: player2.userId,
      });

      console.log(`[Match] 创建对战房间: ${room.id}, 玩家: ${player1.userId} vs ${player2.userId}`);

      const matchResult = {
        roomId: room.id,
        player1,
        player2,
      };

      // 调用回调通知匹配成功
      if (player1.onMatched) {
        player1.onMatched(matchResult);
      }
      if (player2.onMatched) {
        player2.onMatched(matchResult);
      }

      return matchResult;
    } catch (err) {
      console.error('[Match] 创建房间失败:', err);
      return null;
    }
  }

  // 创建好友房间
  async createFriendRoom(userId) {
    try {
      const code = this.generateRoomCode();
      const expiresAt = new Date(Date.now() + 30 * 60 * 1000); // 30分钟过期

      const room = await Room.create({
        type: 'friend',
        status: 'waiting',
        player1_id: userId,
        friend_code: code,
        expires_at: expiresAt,
      });

      console.log(`[Match] 创建好友房间: ${room.id}, 房间码: ${code}`);

      return {
        roomId: room.id,
        code,
      };
    } catch (err) {
      console.error('[Match] 创建好友房间失败:', err);
      return null;
    }
  }

  // 加入好友房间
  async joinFriendRoom(userId, code) {
    try {
      const room = await Room.findOne({
        where: {
          friend_code: code,
          status: 'waiting',
          expires_at: { [Op.gt]: new Date() },
          player2_id: null,
        },
      });

      if (!room) {
        throw new Error('房间不存在或已过期');
      }

      if (room.player1_id === userId) {
        throw new Error('不能加入自己的房间');
      }

      room.player2_id = userId;
      await room.save();

      console.log(`[Match] 用户 ${userId} 加入好友房间: ${room.id}`);

      return room;
    } catch (err) {
      console.error('[Match] 加入好友房间失败:', err);
      throw err;
    }
  }

  // 生成6位房间码
  generateRoomCode() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // 去除易混淆字符
    let code = '';
    for (let i = 0; i < 6; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
  }

  // 获取队列状态
  getQueueStatus() {
    return {
      queueLength: this.queue.length,
      players: this.queue.map(p => ({
        userId: p.userId,
        score: p.score,
        waitTime: Date.now() - p.joinedAt,
      })),
    };
  }
}

// 单例模式
let instance = null;

const getMatchService = () => {
  if (!instance) {
    instance = new MatchService();
  }
  return instance;
};

module.exports = { getMatchService };
