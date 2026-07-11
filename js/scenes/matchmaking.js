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

export const matchmakingScene = {
  init(state) {
    // 监听匹配状态变化
    this.setupMatchmakingListeners(state);
  },

  dispose() {
    // 离开匹配场景时清理监听，避免重复注册
    gameNetwork.clearMatchmakingListeners();
  },

  setupMatchmakingListeners(state) {
    // 监听匹配队列状态
    gameNetwork.onMatchmakingStarted(() => {
      console.log('[Matchmaking] 已进入匹配队列');
    });

    // 监听匹配超时
    gameNetwork.onMatchmakingTimeout(() => {
      state.ui.toast = '匹配超时，请重试';
      state.ui.toastMs = 2000;
      state.scene = 'home';
    });

    // 监听匹配错误
    gameNetwork.onMatchmakingError((error) => {
      state.ui.toast = error.message || '匹配失败';
      state.ui.toastMs = 2000;
      state.scene = 'home';
    });

    // 监听匹配取消
    gameNetwork.onMatchmakingCancelled(() => {
      state.scene = 'home';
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

    if (state.matchedOpponent) {
      drawFittedText(ctx, '匹配成功！', layout.width / 2, layout.height * 0.25, layout.width - 40);
    } else {
      drawFittedText(ctx, '匹配对手中...', layout.width / 2, layout.height * 0.25, layout.width - 40);
    }

    // 匹配动画（旋转的八卦图）
    const animProgress = (Date.now() % 2000) / 2000;
    ctx.save();
    ctx.translate(layout.width / 2, layout.height * 0.42);
    ctx.rotate(animProgress * Math.PI * 2);

    // 绘制八卦图样式
    ctx.fillStyle = '#8a3029';
    ctx.beginPath();
    ctx.arc(0, 0, 40, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#f3dfb6';
    ctx.beginPath();
    ctx.arc(0, 0, 30, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#8a3029';
    ctx.font = 'bold 24px serif';
    ctx.fillText('战', 0, 8);
    ctx.restore();

    // 等待时间
    const waitTime = Math.floor((Date.now() - state.matchStartTime) / 1000);
    ctx.fillStyle = '#d3c4a8';
    ctx.font = '16px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`已等待 ${waitTime} 秒`, layout.width / 2, layout.height * 0.55);

    // 对手信息（匹配成功后显示）
    if (state.matchedOpponent) {
      // 绘制对手信息卡片
      ctx.fillStyle = 'rgba(138, 48, 41, 0.3)';
      ctx.fillRect(layout.width / 2 - 120, layout.height * 0.62, 240, 80);

      ctx.fillStyle = '#f3dfb6';
      ctx.font = 'bold 20px serif';
      ctx.fillText(`对手: ${state.matchedOpponent.nickname}`, layout.width / 2, layout.height * 0.66);

      ctx.fillStyle = '#d3c4a8';
      ctx.font = '16px sans-serif';
      const oppScore = state.matchedOpponent.score != null ? ` · 积分: ${state.matchedOpponent.score}` : '';
      ctx.fillText(`段位: ${state.matchedOpponent.rank}${oppScore}`, layout.width / 2, layout.height * 0.71);

      // 显示倒计时
      if (state.matchFoundTime) {
        const countdown = Math.max(0, 5 - Math.floor((Date.now() - state.matchFoundTime) / 1000));
        if (countdown > 0) {
          ctx.fillStyle = '#ffd700';
          ctx.font = 'bold 18px sans-serif';
          ctx.fillText(`${countdown} 秒后开始游戏...`, layout.width / 2, layout.height * 0.76);
        }
      }
    } else {
      // 显示匹配提示
      ctx.fillStyle = 'rgba(211, 196, 168, 0.6)';
      ctx.font = '14px sans-serif';
      drawFittedText(ctx, '正在为您寻找实力相近的对手', layout.width / 2, layout.height * 0.65, layout.width - 60);
    }

    // 取消按钮
    drawButton(ctx, layout.cancelButton, '取消');
  },

  handleTouch(state, layout, point, type) {
    if (type !== 'start') return true;

    if (pointInRect(point, layout.cancelButton)) {
      gameNetwork.cancelMatchmaking();
      state.scene = 'home';
      return true;
    }

    return true;
  }
};
