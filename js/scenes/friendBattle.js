import { gameNetwork } from '../network/gameNetwork';
import { pointInRect } from '../systems/board';
import { drawFittedText } from '../ui/text';

const drawButton = (ctx, rect, label, disabled = false) => {
  ctx.fillStyle = disabled ? 'rgba(84, 78, 70, 0.6)' : '#8a3029';
  ctx.fillRect(rect.x, rect.y, rect.width, rect.height);
  ctx.strokeStyle = disabled ? 'rgba(46, 36, 28, 0.45)' : 'rgba(245, 223, 184, 0.7)';
  ctx.lineWidth = 2;
  ctx.strokeRect(rect.x + 1, rect.y + 1, rect.width - 2, rect.height - 2);

  ctx.fillStyle = disabled ? 'rgba(232, 221, 201, 0.55)' : '#f3dfb6';
  ctx.font = 'bold 18px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  drawFittedText(ctx, label, rect.x + rect.width / 2, rect.y + rect.height / 2, rect.width - 18);
};

export const friendBattleScene = {
  init(state) {
    // 初始化状态
    state.friendRoomMode = state.friendRoomMode || 'create';
    state.friendRoomCode = null;
    state.roomCodeInput = '';
    state.friendRoomReady = { player1: false, player2: false };

    // 设置网络监听
    this.setupFriendRoomListeners(state);
  },

  dispose() {
    // 离开好友对战场景时清理监听
    gameNetwork.clearFriendRoomListeners();
  },

  setupFriendRoomListeners(state) {
    // 监听对手加入
    gameNetwork.onFriendJoined((data) => {
      state.ui.toast = `${data.player.nickname} 加入了房间`;
      state.ui.toastMs = 2000;
    });

    // 监听准备状态更新
    gameNetwork.onPlayerReadyUpdate((data) => {
      state.friendRoomReady = {
        player1: data.player1Ready,
        player2: data.player2Ready,
      };

      if (data.player1Ready && data.player2Ready) {
        state.ui.toast = '双方已准备就绪';
        state.ui.toastMs = 1500;
      }
    });

    // 监听游戏开始
    gameNetwork.onGameStart((data) => {
      state.scene = 'playing';
      state.ui.toast = '游戏开始！';
      state.ui.toastMs = 1500;
    });

    // 监听错误
    gameNetwork.onFriendRoomError((error) => {
      state.ui.toast = error.message || '操作失败';
      state.ui.toastMs = 2000;
    });
  },

  draw(ctx, state, layout) {
    ctx.fillStyle = '#4b2e24';
    ctx.fillRect(0, 0, layout.width, layout.height);

    // 标题
    ctx.fillStyle = '#f3dfb6';
    ctx.font = 'bold 28px serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    drawFittedText(ctx, '好友对战', layout.width / 2, layout.height * 0.15, layout.width - 40);

    // 如果已经在房间中，显示准备状态
    if (state.friendRoomCode && gameNetwork.isOnline()) {
      this.drawRoomState(ctx, state, layout);
      return;
    }

    if (state.friendRoomMode === 'create') {
      // 创建房间模式
      if (state.friendRoomCode) {
        // 显示房间码
        ctx.fillStyle = '#d3c4a8';
        ctx.font = '18px sans-serif';
        ctx.fillText('将房间码分享给好友', layout.width / 2, layout.height * 0.35);

        ctx.fillStyle = '#f3dfb6';
        ctx.font = 'bold 48px monospace';
        ctx.fillText(state.friendRoomCode, layout.width / 2, layout.height * 0.45);

        ctx.fillStyle = '#d3c4a8';
        ctx.font = '14px sans-serif';
        ctx.fillText('等待对手加入...', layout.width / 2, layout.height * 0.55);
      } else {
        // 创建房间按钮
        drawButton(ctx, layout.createRoomButton, '创建房间');
      }
    } else if (state.friendRoomMode === 'join') {
      // 加入房间模式
      ctx.fillStyle = '#d3c4a8';
      ctx.font = '18px sans-serif';
      ctx.fillText('输入6位房间码', layout.width / 2, layout.height * 0.35);

      // 输入框
      ctx.fillStyle = '#5f4a35';
      ctx.fillRect(layout.codeInput.x, layout.codeInput.y,
                   layout.codeInput.width, layout.codeInput.height);
      ctx.fillStyle = '#f3dfb6';
      ctx.font = 'bold 32px monospace';
      ctx.fillText(state.roomCodeInput || '______', layout.width / 2,
                   layout.codeInput.y + layout.codeInput.height / 2);

      // 数字键盘
      this.drawNumberPad(ctx, layout);

      // 确认按钮：未满 6 位时置灰
      const canJoin = !!(state.roomCodeInput && state.roomCodeInput.length === 6);
      drawButton(ctx, layout.joinRoomButton, '加入房间', !canJoin);
    }

    // 切换模式按钮
    const modeText = state.friendRoomMode === 'create' ? '加入房间' : '创建房间';
    drawButton(ctx, layout.switchModeButton, modeText);

    // 返回按钮
    drawButton(ctx, layout.backButton, '返回');
  },

  drawRoomState(ctx, state, layout) {
    // 显示房间码
    ctx.fillStyle = '#d3c4a8';
    ctx.font = '16px sans-serif';
    ctx.fillText('房间码', layout.width / 2, layout.height * 0.25);

    ctx.fillStyle = '#f3dfb6';
    ctx.font = 'bold 36px monospace';
    ctx.fillText(state.friendRoomCode, layout.width / 2, layout.height * 0.32);

    // 显示对手信息
    const opponent = gameNetwork.getOpponent();
    if (opponent) {
      ctx.fillStyle = '#d3c4a8';
      ctx.font = '16px sans-serif';
      ctx.fillText(`对手: ${opponent.nickname}`, layout.width / 2, layout.height * 0.42);
    } else {
      ctx.fillStyle = '#d3c4a8';
      ctx.font = '16px sans-serif';
      ctx.fillText('等待对手加入...', layout.width / 2, layout.height * 0.42);
    }

    // 显示准备状态（按本端角色映射为"你/对手"）
    const readyY = layout.height * 0.52;
    ctx.fillStyle = '#d3c4a8';
    ctx.font = '14px sans-serif';
    ctx.fillText('准备状态', layout.width / 2, readyY);

    const isHost = gameNetwork.isHostPlayer();
    const player1Ready = state.friendRoomReady?.player1 || false;
    const player2Ready = state.friendRoomReady?.player2 || false;
    const myReady = isHost ? player1Ready : player2Ready;
    const oppReady = isHost ? player2Ready : player1Ready;

    const statusY = readyY + 30;
    ctx.font = '16px sans-serif';
    ctx.fillStyle = myReady ? '#4CAF50' : '#999';
    ctx.fillText(`你: ${myReady ? '已准备' : '未准备'}`, layout.width / 2 - 80, statusY);

    ctx.fillStyle = oppReady ? '#4CAF50' : '#999';
    ctx.fillText(`对手: ${oppReady ? '已准备' : '未准备'}`, layout.width / 2 + 80, statusY);

    // 准备按钮：有对手且本端未准备时可点
    if (opponent && !myReady) {
      drawButton(ctx, layout.readyButton, '准备');
    } else if (myReady && oppReady) {
      ctx.fillStyle = '#4CAF50';
      ctx.font = 'bold 18px sans-serif';
      ctx.fillText('双方已准备，游戏即将开始...', layout.width / 2, layout.height * 0.75);
    } else if (myReady && !oppReady) {
      ctx.fillStyle = '#d3c4a8';
      ctx.font = '14px sans-serif';
      ctx.fillText('已准备，等待对手...', layout.width / 2, layout.height * 0.75);
    }

    // 离开房间按钮
    drawButton(ctx, layout.leaveRoomButton, '离开房间');
  },

  drawNumberPad(ctx, layout) {
    const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '清除'];
    const cols = 3;
    const keyWidth = 60;
    const keyHeight = 50;
    const startX = layout.width / 2 - (cols * keyWidth + (cols - 1) * 10) / 2;
    const startY = layout.height * 0.5;

    keys.forEach((key, index) => {
      const row = Math.floor(index / cols);
      const col = index % cols;
      const x = startX + col * (keyWidth + 10);
      const y = startY + row * (keyHeight + 10);

      ctx.fillStyle = '#5f4a35';
      ctx.fillRect(x, y, keyWidth, keyHeight);
      ctx.strokeStyle = 'rgba(245, 223, 184, 0.7)';
      ctx.lineWidth = 2;
      ctx.strokeRect(x + 1, y + 1, keyWidth - 2, keyHeight - 2);

      ctx.fillStyle = '#f3dfb6';
      ctx.font = 'bold 20px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(key, x + keyWidth / 2, y + keyHeight / 2);
    });
  },

  handleTouch(state, layout, point, type) {
    if (type !== 'start') return true;

    // 如果在房间中，处理房间内的按钮
    if (state.friendRoomCode && gameNetwork.isOnline()) {
      // 准备按钮
      if (pointInRect(point, layout.readyButton)) {
        this.playerReady(state);
        return true;
      }

      // 离开房间按钮
      if (pointInRect(point, layout.leaveRoomButton)) {
        this.leaveRoom(state);
        return true;
      }

      return true;
    }

    // 创建房间按钮
    if (state.friendRoomMode === 'create' && !state.friendRoomCode) {
      if (pointInRect(point, layout.createRoomButton)) {
        this.createRoom(state);
        return true;
      }
    }

    // 加入房间按钮
    if (state.friendRoomMode === 'join') {
      if (pointInRect(point, layout.joinRoomButton)) {
        if (state.roomCodeInput && state.roomCodeInput.length === 6) {
          this.joinRoom(state);
        } else {
          wx.showToast({ title: '请输入6位房间码', icon: 'none' });
        }
        return true;
      }

      // 数字键盘处理
      this.handleNumberPadTouch(state, layout, point);
    }

    // 切换模式按钮
    if (pointInRect(point, layout.switchModeButton)) {
      state.friendRoomMode = state.friendRoomMode === 'create' ? 'join' : 'create';
      state.friendRoomCode = null;
      state.roomCodeInput = '';
      return true;
    }

    // 返回按钮
    if (pointInRect(point, layout.backButton)) {
      state.scene = 'home';
      state.friendRoomMode = 'create';
      state.friendRoomCode = null;
      state.roomCodeInput = '';
      return true;
    }

    return true;
  },

  async createRoom(state) {
    try {
      const result = await gameNetwork.createFriendRoom();
      state.friendRoomCode = result.code;
      wx.showToast({ title: '房间创建成功', icon: 'success' });
    } catch (err) {
      console.error('创建房间失败:', err);
      wx.showToast({ title: '创建房间失败', icon: 'none' });
    }
  },

  async joinRoom(state) {
    try {
      const result = await gameNetwork.joinFriendRoom(state.roomCodeInput);
      state.friendRoomCode = result.code || state.roomCodeInput;
      state.roomCodeInput = '';
      wx.showToast({ title: '加入成功', icon: 'success' });
    } catch (err) {
      console.error('加入房间失败:', err);
      wx.showToast({ title: err.message || '加入失败', icon: 'none' });
    }
  },

  playerReady(state) {
    try {
      gameNetwork.playerReady();
      state.friendRoomReady = state.friendRoomReady || { player1: false, player2: false };
      // 乐观更新本端准备状态，随后会被服务端广播覆盖
      if (gameNetwork.isHostPlayer()) {
        state.friendRoomReady.player1 = true;
      } else {
        state.friendRoomReady.player2 = true;
      }
      wx.showToast({ title: '已准备', icon: 'success' });
    } catch (err) {
      console.error('准备失败:', err);
      wx.showToast({ title: '准备失败', icon: 'none' });
    }
  },

  leaveRoom(state) {
    try {
      gameNetwork.leaveRoom();
      state.friendRoomCode = null;
      state.friendRoomReady = { player1: false, player2: false };
      state.scene = 'home';
      wx.showToast({ title: '已离开房间', icon: 'success' });
    } catch (err) {
      console.error('离开房间失败:', err);
    }
  },

  handleNumberPadTouch(state, layout, point) {
    const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '清除'];
    const cols = 3;
    const keyWidth = 60;
    const keyHeight = 50;
    const startX = layout.width / 2 - (cols * keyWidth + (cols - 1) * 10) / 2;
    const startY = layout.height * 0.5;

    keys.forEach((key, index) => {
      const row = Math.floor(index / cols);
      const col = index % cols;
      const x = startX + col * (keyWidth + 10);
      const y = startY + row * (keyHeight + 10);

      if (point.x >= x && point.x <= x + keyWidth &&
          point.y >= y && point.y <= y + keyHeight) {
        if (key === '清除') {
          state.roomCodeInput = '';
        } else {
          if (!state.roomCodeInput) state.roomCodeInput = '';
          if (state.roomCodeInput.length < 6) {
            state.roomCodeInput += key;
          }
        }
      }
    });
  }
};
