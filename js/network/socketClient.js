import { getAuthToken } from '../api/auth';
import { SOCKET_URL } from '../config/network';

class SocketClient {
  constructor() {
    this.socketTask = null;
    this.connected = false;
    this.reconnectAttempts = 0;
    this.maxReconnectAttempts = 5;
    this.messageQueue = [];
    this.listeners = new Map();
    this.reconnectTimer = null;
  }

  connect() {
    return new Promise((resolve, reject) => {
      const token = getAuthToken();
      if (!token) {
        reject(new Error('未登录，无法连接服务器'));
        return;
      }

      try {
        this.socketTask = wx.connectSocket({
          url: `${SOCKET_URL}?token=${token}`,
          success: () => {
            console.log('[Socket] 连接请求已发送');
          },
          fail: (err) => {
            console.error('[Socket] 连接失败:', err);
            reject(err);
          },
        });

        this.socketTask.onOpen(() => {
          console.log('[Socket] 连接成功');
          this.connected = true;
          this.reconnectAttempts = 0;
          this.flushMessageQueue();
          resolve();
        });

        this.socketTask.onMessage((res) => {
          try {
            const data = JSON.parse(res.data);
            const type = data.type;
            this.emit(type, data);
          } catch (err) {
            console.error('[Socket] 消息解析失败:', err);
          }
        });

        this.socketTask.onClose((res) => {
          console.log('[Socket] 连接关闭:', res);
          this.connected = false;
          this.tryReconnect();
        });

        this.socketTask.onError((err) => {
          console.error('[Socket] 连接错误:', err);
          this.connected = false;
          reject(err);
        });
      } catch (err) {
        console.error('[Socket] 创建连接失败:', err);
        reject(err);
      }
    });
  }

  send(type, data = {}) {
    const message = JSON.stringify({ type, ...data });

    if (!this.connected) {
      this.messageQueue.push({ type, data });
      return;
    }

    this.socketTask.send({
      data: message,
      success: () => {
        console.log(`[Socket] 发送消息: ${type}`);
      },
      fail: (err) => {
        console.error(`[Socket] 发送消息失败: ${type}`, err);
        this.messageQueue.push({ type, data });
      },
    });
  }

  on(type, callback) {
    if (!this.listeners.has(type)) {
      this.listeners.set(type, []);
    }
    this.listeners.get(type).push(callback);
  }

  off(type, callback) {
    if (!this.listeners.has(type)) return;

    if (callback) {
      const callbacks = this.listeners.get(type).filter(cb => cb !== callback);
      this.listeners.set(type, callbacks);
    } else {
      this.listeners.delete(type);
    }
  }

  emit(type, data) {
    const callbacks = this.listeners.get(type);
    if (callbacks) {
      callbacks.forEach(cb => cb(data));
    }
  }

  disconnect() {
    if (this.socketTask) {
      this.socketTask.close();
      this.socketTask = null;
    }
    this.connected = false;
    this.messageQueue = [];
    this.listeners.clear();
  }

  tryReconnect() {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      console.error('[Socket] 达到最大重连次数');
      wx.showToast({ title: '网络连接失败', icon: 'none' });
      return;
    }

    this.reconnectAttempts++;
    const delay = Math.min(1000 * Math.pow(2, this.reconnectAttempts - 1), 10000);

    console.log(`[Socket] ${delay}ms 后尝试第 ${this.reconnectAttempts} 次重连`);

    this.reconnectTimer = setTimeout(() => {
      this.connect()
        .then(() => {
          console.log('[Socket] 重连成功');
          wx.showToast({ title: '网络已恢复', icon: 'success' });
        })
        .catch((err) => {
          console.error('[Socket] 重连失败:', err);
        });
    }, delay);
  }

  flushMessageQueue() {
    while (this.messageQueue.length > 0) {
      const { type, data } = this.messageQueue.shift();
      this.send(type, data);
    }
  }

  isConnected() {
    return this.connected;
  }
}

export const socketClient = new SocketClient();
