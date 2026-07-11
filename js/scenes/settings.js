import { clearSavedProgress, goHome, toggleSetting } from '../core/commands';
import { pointInRect } from '../systems/board';
import { drawFittedText, drawWrappedText } from '../ui/text';

const drawButton = (ctx, rect, label, tone = 'normal') => {
  ctx.fillStyle = tone === 'danger' ? '#7a2a28' : '#8a3029';
  ctx.fillRect(rect.x, rect.y, rect.width, rect.height);
  ctx.strokeStyle = 'rgba(245, 223, 184, 0.72)';
  ctx.lineWidth = 2;
  ctx.strokeRect(rect.x + 1, rect.y + 1, rect.width - 2, rect.height - 2);

  ctx.fillStyle = '#f3dfb6';
  ctx.font = 'bold 17px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  drawFittedText(ctx, label, rect.x + rect.width / 2, rect.y + rect.height / 2, rect.width - 18);
};

const stateLabel = (enabled) => enabled ? '开' : '关';

export const settingsScene = {
  draw(ctx, state, layout) {
    const settings = state.settings || {};

    drawButton(ctx, layout.settingsBackButton, '返回');

    ctx.fillStyle = '#4b2e24';
    ctx.font = 'bold 30px serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('设置', layout.width / 2, layout.height * 0.18);

    ctx.fillStyle = 'rgba(75, 46, 36, 0.72)';
    ctx.font = '14px sans-serif';
    drawWrappedText(
      ctx,
      '当前音效仅预留接口。清除进度会重置铜钱、星级、解锁和新手引导。',
      layout.width / 2 - Math.min(280, layout.width - 48) / 2,
      layout.height * 0.23,
      Math.min(280, layout.width - 48),
      18,
      3
    );

    drawButton(ctx, layout.settingsSoundButton, `音效：${stateLabel(settings.soundEnabled !== false)}`);
    drawButton(ctx, layout.settingsClearButton, '清除进度', 'danger');

    ctx.fillStyle = 'rgba(70, 50, 36, 0.72)';
    ctx.font = '12px sans-serif';
    ctx.textAlign = 'center';
    drawFittedText(ctx, `铜钱 ${state.progress.coins} · 已解锁 ${state.unlockedLevels.length} 关`, layout.width / 2, layout.height * 0.72, layout.width - 36);
  },

  handleTouch(state, layout, point, type) {
    if (type !== 'start') return true;

    if (pointInRect(point, layout.settingsBackButton)) {
      goHome(state);
      return true;
    }

    if (pointInRect(point, layout.settingsSoundButton)) {
      toggleSetting(state, 'soundEnabled');
      return true;
    }

    if (pointInRect(point, layout.settingsClearButton)) {
      clearSavedProgress(state);
      return true;
    }

    return true;
  },
};