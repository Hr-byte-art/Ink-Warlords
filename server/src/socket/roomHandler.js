const { getMatchService } = require('../services/MatchService');
const { sendToUser, broadcastToRoom, getClients } = require('./index');
const Room = require('../models/Room');
const User = require('../models/User');
const RankRecord = require('../models/RankRecord');

const roomHandler = (wss, ws) => {
  const matchService = getMatchService();

  ws.on('message', async (message) => {
    try {
      const data = JSON.parse(message);

      if (data.type === 'create_friend_room') {
        const userId = ws.userId;
        const result = await matchService.createFriendRoom(userId);

        if (!result) {
          ws.send(JSON.stringify({ type: 'friend_room_error', message: '创建房间失败' }));
          return;
        }

        ws.roomId = result.roomId;
        ws.send(JSON.stringify({
          type: 'friend_room_created',
          roomId: result.roomId,
          code: result.code,
        }));

        console.log(`[Room] 用户 ${userId} 创建好友房间: ${result.code}`);

      } else if (data.type === 'join_friend_room') {
        const userId = ws.userId;
        const { code } = data;

        if (!code || code.length !== 6) {
          ws.send(JSON.stringify({ type: 'join_room_error', message: '房间码无效' }));
          return;
        }

        const room = await matchService.joinFriendRoom(userId, code.toUpperCase());

        if (!room) {
          ws.send(JSON.stringify({ type: 'join_room_error', message: '加入房间失败' }));
          return;
        }

        ws.roomId = room.id;

        const host = await User.findByPk(room.player1_id);
        const hostRank = await RankRecord.findOne({ where: { user_id: room.player1_id } });

        broadcastToRoom(room.id, {
          type: 'friend_joined',
          roomId: room.id,
          player: {
            userId: userId,
            nickname: ws.user?.nickname || '玩家',
          },
        }, userId);

        ws.send(JSON.stringify({
          type: 'friend_room_joined',
          roomId: room.id,
          host: {
            userId: host.id,
            nickname: host.nickname,
            avatarUrl: host.avatar_url,
            rank: hostRank?.rank || 1,
            score: hostRank?.score || 0,
          },
        }));

        console.log(`[Room] 用户 ${userId} 加入好友房间: ${code}`);

      } else if (data.type === 'player_ready') {
        const userId = ws.userId;
        const { roomId } = data;

        const room = await Room.findByPk(roomId);
        if (!room) {
          ws.send(JSON.stringify({ type: 'room_error', message: '房间不存在' }));
          return;
        }

        if (room.player1_id === userId) {
          room.player1_ready = true;
        } else if (room.player2_id === userId) {
          room.player2_ready = true;
        }

        await room.save();

        broadcastToRoom(roomId, {
          type: 'player_ready_update',
          userId,
          player1Ready: room.player1_ready,
          player2Ready: room.player2_ready,
        });

        if (room.player1_ready && room.player2_ready) {
          room.status = 'playing';
          await room.save();

          broadcastToRoom(roomId, {
            type: 'game_start',
            roomId: room.id,
            startTime: Date.now(),
          });

          console.log(`[Room] 房间 ${roomId} 双方准备就绪，游戏开始`);
        }

      } else if (data.type === 'leave_room') {
        const userId = ws.userId;
        const { roomId } = data;

        const room = await Room.findByPk(roomId);
        if (!room) return;

        ws.roomId = null;

        if (room.status === 'waiting') {
          await room.destroy();
          console.log(`[Room] 房间 ${roomId} 已删除`);
        } else {
          broadcastToRoom(roomId, { type: 'player_left', userId }, userId);
        }
      }
    } catch (err) {
      console.error('[Room] 消息处理失败:', err);
    }
  });
};

module.exports = roomHandler;
