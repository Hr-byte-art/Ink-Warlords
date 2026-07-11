import { socketClient } from './socketClient';

// 匹配 / 好友房间 / 对局 三组场景级事件，dispose 时按组清理，避免重复注册与泄漏
const MATCHMAKING_EVENTS = [
  'match_found',
  'matchmaking_started',
  'matchmaking_timeout',
  'matchmaking_error',
  'matchmaking_cancelled',
];

const FRIEND_ROOM_EVENTS = [
  'friend_room_created',
  'friend_room_joined',
  'join_room_error',
  'friend_joined',
  'player_ready_update',
  'friend_room_error',
  'game_start',
];

const BATTLE_EVENTS = [
  'player_action',
  'opponent_disconnected',
  'opponent_reconnected',
  'game_ended',
  'chat_message',
  'emote',
];

class GameNetwork {
  constructor() {
    this.roomId = null;
    this.opponent = null;
    this.isHost = false;
    this.gameStartTime = null;
    this.actionSequence = 0;
    this.isOnlineMode = false;
  }

  // 幂等注册：同一事件先清后加，避免场景反复进出时监听累积
  once(type, callback) {
    socketClient.off(type);
    socketClient.on(type, callback);
  }

  // 开始匹配
  startMatchmaking(rank, score) {
    return new Promise((resolve) => {
      this.once('match_found', (data) => {
        this.roomId = data.roomId;
        this.opponent = data.opponent;
        this.isHost = true;
        this.isOnlineMode = true;
        resolve(data);
      });

      socketClient.send('start_matchmaking', { rank, score });
    });
  }

  // 取消匹配
  cancelMatchmaking() {
    socketClient.send('cancel_matchmaking');
  }

  onMatchmakingStarted(callback) {
    this.once('matchmaking_started', callback);
  }

  onMatchmakingTimeout(callback) {
    this.once('matchmaking_timeout', callback);
  }

  onMatchmakingError(callback) {
    this.once('matchmaking_error', callback);
  }

  onMatchmakingCancelled(callback) {
    this.once('matchmaking_cancelled', callback);
  }

  // 创建好友房间（本端为房主）
  createFriendRoom() {
    return new Promise((resolve) => {
      this.once('friend_room_created', (data) => {
        this.roomId = data.roomId;
        this.isHost = true;
        this.isOnlineMode = true;
        resolve(data);
      });

      socketClient.send('create_friend_room');
    });
  }

  // 加入好友房间（本端为加入者，房主信息存入 opponent）
  joinFriendRoom(code) {
    return new Promise((resolve, reject) => {
      const onJoined = (data) => {
        this.roomId = data.roomId;
        this.opponent = data.host || null;
        this.isHost = false;
        this.isOnlineMode = true;
        socketClient.off('join_room_error');
        resolve(data);
      };

      const onError = (err) => {
        socketClient.off('friend_room_joined');
        reject(new Error(err.message));
      };

      this.once('friend_room_joined', onJoined);
      this.once('join_room_error', onError);

      socketClient.send('join_friend_room', { code });
    });
  }

  // 发送准备就绪
  playerReady() {
    socketClient.send('player_ready', { roomId: this.roomId });
  }

  // 发送游戏操作
  sendAction(action) {
    if (!this.isOnlineMode) return;

    const timestamp = Date.now();
    this.actionSequence++;

    socketClient.send('player_action', {
      roomId: this.roomId,
      action,
      timestamp,
      sequence: this.actionSequence,
    });
  }

  // 监听对手操作
  onOpponentAction(callback) {
    this.once('player_action', (data) => {
      if (data.userId !== (this.opponent && this.opponent.userId)) return;
      callback(data.action, data.timestamp);
    });
  }

  // 监听对手断线
  onOpponentDisconnected(callback) {
    this.once('opponent_disconnected', callback);
  }

  // 监听对手重连
  onOpponentReconnected(callback) {
    this.once('opponent_reconnected', callback);
  }

  // 监听好友加入房间（房主侧据此设置对手信息）
  onFriendJoined(callback) {
    this.once('friend_joined', (data) => {
      if (data && data.player) {
        this.opponent = data.player;
      }
      callback(data);
    });
  }

  // 监听准备状态更新
  onPlayerReadyUpdate(callback) {
    this.once('player_ready_update', callback);
  }

  // 监听好友房间错误
  onFriendRoomError(callback) {
    this.once('friend_room_error', callback);
  }

  // 监听游戏开始
  onGameStart(callback) {
    this.once('game_start', (data) => {
      this.gameStartTime = data && data.startTime;
      callback(data);
    });
  }

  // 发送聊天消息
  sendChatMessage(message) {
    socketClient.send('chat_message', {
      roomId: this.roomId,
      message,
      timestamp: Date.now(),
    });
  }

  // 发送表情
  sendEmote(emoteId) {
    socketClient.send('emote', {
      roomId: this.roomId,
      emoteId,
      timestamp: Date.now(),
    });
  }

  // 监听聊天
  onChatMessage(callback) {
    this.once('chat_message', callback);
  }

  // 监听表情
  onEmote(callback) {
    this.once('emote', callback);
  }

  // 提交游戏结果
  submitGameResult(result) {
    if (!this.isOnlineMode) return;

    socketClient.send('game_end', {
      roomId: this.roomId,
      result,
    });
  }

  // 监听游戏结束
  onGameEnded(callback) {
    this.once('game_ended', callback);
  }

  // 离开房间
  leaveRoom() {
    if (!this.roomId) return;

    socketClient.send('leave_room', { roomId: this.roomId });
    this.cleanup();
  }

  // 按组清理监听
  clearMatchmakingListeners() {
    MATCHMAKING_EVENTS.forEach((type) => socketClient.off(type));
  }

  clearFriendRoomListeners() {
    FRIEND_ROOM_EVENTS.forEach((type) => socketClient.off(type));
  }

  clearBattleListeners() {
    BATTLE_EVENTS.forEach((type) => socketClient.off(type));
  }

  // 清理状态
  cleanup() {
    this.roomId = null;
    this.opponent = null;
    this.isHost = false;
    this.gameStartTime = null;
    this.actionSequence = 0;
    this.isOnlineMode = false;
  }

  getRoomId() {
    return this.roomId;
  }

  getOpponent() {
    return this.opponent;
  }

  isHostPlayer() {
    return this.isHost;
  }

  isOnline() {
    return this.isOnlineMode;
  }
}

export const gameNetwork = new GameNetwork();
