const { getMatchService } = require('../services/MatchService');
const { sendToUser, broadcastToRoom } = require('./index');
const User = require('../models/User');
const RankRecord = require('../models/RankRecord');

const matchHandler = (wss, ws) => {
  const matchService = getMatchService();

  ws.on('message', async (message) => {
    try {
      const data = JSON.parse(message);
      if (data.type !== 'start_matchmaking' && data.type !== 'cancel_matchmaking') return;

      if (data.type === 'start_matchmaking') {
        const { rank, score } = data;
        const userId = ws.userId;

        console.log(`[Match] 用户 ${userId} 开始匹配，段位: ${rank}, 分数: ${score}`);

        matchService.joinQueue(userId, ws.userId, { rank, score }, async (matchResult) => {
          try {
            const { roomId, player1, player2 } = matchResult;

            const [opponent, opponentRank] = await Promise.all([
              User.findByPk(player2.userId),
              RankRecord.findOne({ where: { user_id: player2.userId } }),
            ]);

            const matchData = {
              type: 'match_found',
              roomId,
              opponent: {
                userId: opponent.id,
                nickname: opponent.nickname,
                avatarUrl: opponent.avatar_url,
                rank: opponentRank?.rank || 1,
                score: opponentRank?.score || 0,
              },
            };

            sendToUser(player1.userId, matchData);
            sendToUser(player2.userId, matchData);

            console.log(`[Match] 匹配成功，房间: ${roomId}, 玩家: ${player1.userId} vs ${player2.userId}`);
          } catch (err) {
            console.error('[Match] 匹配成功通知失败:', err);
          }
        });

        ws.send(JSON.stringify({
          type: 'matchmaking_started',
          message: '已进入匹配队列',
          queueLength: matchService.getQueueStatus().queueLength,
        }));

        setTimeout(() => {
          const stillInQueue = matchService.queue.find(p => p.userId === userId);
          if (stillInQueue) {
            matchService.leaveQueue(userId);
            ws.send(JSON.stringify({
              type: 'matchmaking_timeout',
              message: '匹配超时，请重试',
            }));
          }
        }, 5 * 60 * 1000);

      } else if (data.type === 'cancel_matchmaking') {
        const userId = ws.userId;
        matchService.leaveQueue(userId);
        console.log(`[Match] 用户 ${userId} 取消匹配`);

        ws.send(JSON.stringify({
          type: 'matchmaking_cancelled',
          message: '已取消匹配',
        }));
      }
    } catch (err) {
      console.error('[Match] 消息处理失败:', err);
    }
  });

  ws.on('close', () => {
    matchService.leaveQueue(ws.userId);
  });
};

module.exports = matchHandler;
