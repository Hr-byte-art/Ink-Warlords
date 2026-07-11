const { broadcastToRoom } = require('./index');

const chatHandler = (wss, ws) => {
  ws.on('message', async (message) => {
    try {
      const data = JSON.parse(message);

      if (data.type === 'chat_message') {
        const userId = ws.userId;
        const { roomId, message: chatMessage, timestamp } = data;

        if (!chatMessage || chatMessage.length > 100) {
          return;
        }

        broadcastToRoom(roomId, {
          type: 'chat_message',
          userId,
          message: chatMessage,
          timestamp,
          serverTimestamp: Date.now(),
        });

      } else if (data.type === 'emote') {
        const userId = ws.userId;
        const { roomId, emoteId, timestamp } = data;

        broadcastToRoom(roomId, {
          type: 'emote',
          userId,
          emoteId,
          timestamp,
          serverTimestamp: Date.now(),
        });
      }
    } catch (err) {
      console.error('[Chat] 消息处理失败:', err);
    }
  });
};

module.exports = chatHandler;
