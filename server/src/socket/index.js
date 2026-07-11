const WebSocket = require('ws');
const url = require('url');
const jwt = require('jsonwebtoken');
const config = require('../config');
const matchHandler = require('./matchHandler');
const roomHandler = require('./roomHandler');
const gameHandler = require('./gameHandler');
const chatHandler = require('./chatHandler');

let wss;
const clients = new Map(); // socket -> { userId, user }

const initSocketServer = (httpServer) => {
  wss = new WebSocket.Server({ server: httpServer });

  // 连接处理
  wss.on('connection', (ws, req) => {
    // 从 URL 参数中获取 token
    const params = url.parse(req.url, true).query;
    const token = params.token;

    if (!token) {
      ws.close(1008, '认证令牌缺失');
      return;
    }

    try {
      const decoded = jwt.verify(token, config.jwt.secret);
      ws.userId = decoded.userId;
      ws.user = decoded;
      clients.set(ws, { userId: decoded.userId, user: decoded });

      console.log(`[Socket] 用户连接: ${decoded.userId}`);

      // 注册事件处理器
      matchHandler(wss, ws);
      roomHandler(wss, ws);
      gameHandler(wss, ws);
      chatHandler(wss, ws);

      ws.send(JSON.stringify({
        type: 'connected',
        message: '连接成功'
      }));
    } catch (err) {
      console.error('[Socket] 认证失败:', err.message);
      ws.close(1008, '认证令牌无效');
    }

    // 断开连接
    ws.on('close', () => {
      const client = clients.get(ws);
      if (client) {
        console.log(`[Socket] 用户断开: ${client.userId}`);
        clients.delete(ws);
      }
    });

    // 错误处理
    ws.on('error', (err) => {
      console.error('[Socket] 连接错误:', err.message);
    });
  });

  console.log('[Socket] WebSocket 服务器初始化完成');
  return wss;
};

const getWSS = () => {
  if (!wss) {
    throw new Error('WebSocket 未初始化');
  }
  return wss;
};

const getClients = () => clients;

// 向特定用户发送消息
const sendToUser = (userId, data) => {
  for (const [ws, client] of clients.entries()) {
    if (client.userId === userId && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(data));
      return true;
    }
  }
  return false;
};

// 向房间内所有用户广播
const broadcastToRoom = (roomId, data, excludeUserId = null) => {
  for (const [ws, client] of clients.entries()) {
    if (ws.roomId === roomId && ws.readyState === WebSocket.OPEN) {
      if (excludeUserId && client.userId === excludeUserId) continue;
      ws.send(JSON.stringify(data));
    }
  }
};

module.exports = { initSocketServer, getWSS, getClients, sendToUser, broadcastToRoom };
