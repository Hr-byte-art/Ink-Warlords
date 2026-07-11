const { sendToUser, broadcastToRoom } = require('./index');
const Room = require('../models/Room');
const Battle = require('../models/Battle');
const RankRecord = require('../models/RankRecord');
const { getAntiCheatService } = require('../services/AntiCheatService');
const { getNetworkOptimizationService } = require('../services/NetworkOptimizationService');

const gameHandler = (wss, ws) => {
  const antiCheatService = getAntiCheatService();
  const networkService = getNetworkOptimizationService();

  ws.on('message', async (message) => {
    try {
      const data = JSON.parse(message);

      if (data.type === 'player_action') {
        const userId = ws.userId;
        const { roomId, action, timestamp, sequence } = data;
        const receiveTime = Date.now();

        const latency = receiveTime - timestamp;
        networkService.recordLatency(userId, latency);

        const room = await Room.findByPk(roomId);
        if (!room || room.status !== 'playing') {
          return;
        }

        if (room.player1_id !== userId && room.player2_id !== userId) {
          return;
        }

        const gameState = room.game_state || {};
        const validationResult = antiCheatService.validateAction(userId, action, gameState);

        if (!validationResult.valid) {
          console.warn(`[Game] 玩家 ${userId} 操作被拒绝: ${validationResult.reason}`);
          ws.send(JSON.stringify({
            type: 'action_rejected',
            reason: validationResult.reason,
            action,
            timestamp: receiveTime,
          }));
          return;
        }

        antiCheatService.syncPlayerState(userId, gameState);
        networkService.createSnapshot(roomId, gameState);

        broadcastToRoom(roomId, {
          type: 'player_action',
          userId,
          action,
          timestamp,
          sequence,
          serverTimestamp: receiveTime,
          latency: networkService.calculateLatencyCompensation(userId),
        });

      } else if (data.type === 'game_end') {
        const userId = ws.userId;
        const { roomId, result } = data;

        const room = await Room.findByPk(roomId);
        if (!room) return;

        if (room.player1_id !== userId && room.player2_id !== userId) {
          return;
        }

        room.status = 'finished';
        room.result = result;
        await room.save();

        const [player1Rank, player2Rank] = await Promise.all([
          RankRecord.findOne({ where: { user_id: room.player1_id } }),
          RankRecord.findOne({ where: { user_id: room.player2_id } }),
        ]);

        const K = 32;
        const expected1 = 1 / (1 + Math.pow(10, (player2Rank.score - player1Rank.score) / 400));
        const expected2 = 1 - expected1;

        const winner = result.winnerId;
        const actual1 = winner === room.player1_id ? 1 : 0;
        const actual2 = winner === room.player2_id ? 1 : 0;

        const scoreChange1 = Math.round(K * (actual1 - expected1));
        const scoreChange2 = Math.round(K * (actual2 - expected2));

        const newScore1 = Math.max(0, player1Rank.score + scoreChange1);
        const newScore2 = Math.max(0, player2Rank.score + scoreChange2);

        await Promise.all([
          RankRecord.update(
            { score: newScore1, wins: actual1 ? player1Rank.wins + 1 : player1Rank.wins, losses: actual1 ? player1Rank.losses : player1Rank.losses + 1 },
            { where: { user_id: room.player1_id } }
          ),
          RankRecord.update(
            { score: newScore2, wins: actual2 ? player2Rank.wins + 1 : player2Rank.wins, losses: actual2 ? player2Rank.losses : player2Rank.losses + 1 },
            { where: { user_id: room.player2_id } }
          ),
        ]);

        await Battle.create({
          room_id: roomId,
          player1_id: room.player1_id,
          player2_id: room.player2_id,
          winner_id: winner,
          player1_rank_before: player1Rank.rank,
          player1_rank_after: player1Rank.rank,
          player1_score_before: player1Rank.score,
          player1_score_after: newScore1,
          player2_rank_before: player2Rank.rank,
          player2_rank_after: player2Rank.rank,
          player2_score_before: player2Rank.score,
          player2_score_after: newScore2,
          duration_ms: result.durationMs,
        });

        broadcastToRoom(roomId, {
          type: 'game_ended',
          roomId,
          winner: result.winnerId,
          player1ScoreChange: scoreChange1,
          player2ScoreChange: scoreChange2,
          player1NewScore: newScore1,
          player2NewScore: newScore2,
        });

        console.log(`[Game] 游戏结束，房间: ${roomId}, 胜者: ${winner}`);

      } else if (data.type === 'reconnect_game') {
        const userId = ws.userId;
        const { roomId } = data;

        const room = await Room.findByPk(roomId);
        if (!room || room.status !== 'playing') {
          ws.send(JSON.stringify({ type: 'game_not_found', message: '游戏不存在或已结束' }));
          return;
        }

        if (room.player1_id !== userId && room.player2_id !== userId) {
          ws.send(JSON.stringify({ type: 'game_not_found', message: '您不是该房间的玩家' }));
          return;
        }

        ws.roomId = roomId;

        ws.send(JSON.stringify({
          type: 'game_state_sync',
          roomId: room.id,
          gameState: room.game_state,
          serverTime: Date.now(),
        }));

        broadcastToRoom(roomId, { type: 'opponent_reconnected', userId }, userId);

        console.log(`[Game] 用户 ${userId} 重连到房间 ${roomId}`);
      }
    } catch (err) {
      console.error('[Game] 消息处理失败:', err);
    }
  });
};

module.exports = gameHandler;
