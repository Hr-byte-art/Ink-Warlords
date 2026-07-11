import { requestStartLevel, goLevelSelect, goSettings, startEndlessMode, goLeaderboard } from '../core/commands';
import { pointInRect } from '../systems/board';
import { drawFittedText } from '../ui/text';
import { socketClient } from '../network/socketClient';
import { gameNetwork } from '../network/gameNetwork';
import { isLogin } from '../api/auth';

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

export const homeScene = {
  draw(ctx, state, layout) {
    ctx.fillStyle = '#4b2e24';
    ctx.font = 'bold 36px serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    drawFittedText(ctx, '纸上谈兵', layout.width / 2, layout.height * 0.2, layout.width - 36);

    ctx.fillStyle = '#9a7b5a';
    ctx.font = 'italic 15px serif';
    drawFittedText(ctx, 'Ink & Warlords', layout.width / 2, layout.height * 0.25, layout.width - 60);

    ctx.fillStyle = '#7b3a2d';
    ctx.font = 'bold 22px serif';
    ctx.fillText('守护阿斗', layout.width / 2, layout.height * 0.29);

    ctx.fillStyle = '#5f4a35';
    ctx.font = '14px sans-serif';
    drawFittedText(ctx, '征兵 · 合成 · 开地 · 武将技能', layout.width / 2, layout.height * 0.36, layout.width - 32);
    drawFittedText(ctx, `当前关卡：${state.level.name} · 铜钱 ${state.progress.coins}`, layout.width / 2, layout.height * 0.4, layout.width - 32);

    drawButton(ctx, layout.homeStartButton, '开始游戏');
    drawButton(ctx, layout.homeEndlessButton, '无尽模式');
    drawButton(ctx, layout.homePvPButton, '联网对战');
    drawButton(ctx, layout.homeFriendButton, '好友对战');
    drawButton(ctx, layout.homeLeaderboardButton, '排行榜');
    drawButton(ctx, layout.homeLevelButton, '选择关卡');
    drawButton(ctx, layout.homeSettingsButton, '设置');

    ctx.fillStyle = 'rgba(70, 50, 36, 0.72)';
    ctx.font = '12px sans-serif';
    drawFittedText(ctx, '提示：两个相同文字可合成，武将会自动释放技能', layout.width / 2, layout.height - 34, layout.width - 28);
  },

  handleTouch(state, layout, point, type) {
    if (type !== 'start') return true;

    if (pointInRect(point, layout.homeStartButton)) {
      requestStartLevel(state, state.currentLevelId);
      return true;
    }

    if (pointInRect(point, layout.homeEndlessButton)) {
      startEndlessMode(state);
      return true;
    }

    if (pointInRect(point, layout.homePvPButton)) {
      // 进入联网对战匹配场景
      this.startMatchmaking(state);
      return true;
    }

    if (pointInRect(point, layout.homeFriendButton)) {
      // 进入好友对战场景
      state.scene = 'friendBattle';
      return true;
    }

    if (pointInRect(point, layout.homeLeaderboardButton)) {
      goLeaderboard(state);
      return true;
    }

    if (pointInRect(point, layout.homeLevelButton)) {
      goLevelSelect(state);
      return true;
    }

    if (pointInRect(point, layout.homeSettingsButton)) {
      goSettings(state);
      return true;
    }

    return true;
  },

  async startMatchmaking(state) {
    try {
      // 检查登录状态
      if (!isLogin()) {
        wx.showToast({
          title: '请先登录',
          icon: 'none',
        });
        return;
      }

      // 连接 WebSocket 服务器
      if (!socketClient.isConnected()) {
        await socketClient.connect();
      }

      // 获取玩家段位信息
      const rankInfo = state.rank || { rank: 1, score: 0 };

      // 设置匹配开始时间
      state.matchStartTime = Date.now();
      state.matchedOpponent = null;
      state.matchFoundTime = null;

      // 切换到匹配场景
      state.scene = 'matchmaking';

      // 开始匹配
      gameNetwork.startMatchmaking(rankInfo.rank, rankInfo.score).then((data) => {
        state.matchedOpponent = data.opponent;
        state.matchRoomId = data.roomId;
        state.matchFoundTime = Date.now();

        // 5秒后自动开始游戏
        setTimeout(() => {
          if (state.scene === 'matchmaking' && state.matchedOpponent) {
            state.scene = 'playing';
          }
        }, 5000);
      });
    } catch (err) {
      console.error('匹配失败:', err);
      wx.showToast({
        title: '网络连接失败',
        icon: 'none',
      });
    }
  },
};