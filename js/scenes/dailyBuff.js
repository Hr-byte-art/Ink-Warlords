import { getDailyOptions, getTodayKey } from '../core/daily';
import { chooseDailyBuff, goHome } from '../core/commands';
import { pointInRect } from '../systems/board';
import { drawFittedText, drawWrappedText } from '../ui/text';

const drawButton = (ctx, rect, label) => {
  ctx.fillStyle = '#8a3029';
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

const drawBuffCard = (ctx, buff, rect) => {
  ctx.fillStyle = 'rgba(245, 226, 185, 0.92)';
  ctx.fillRect(rect.x, rect.y, rect.width, rect.height);
  ctx.strokeStyle = '#d8a442';
  ctx.lineWidth = 2;
  ctx.strokeRect(rect.x, rect.y, rect.width, rect.height);

  ctx.fillStyle = '#8a3029';
  ctx.font = 'bold 18px serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  drawFittedText(ctx, buff.name, rect.x + 14, rect.y + 10, rect.width - 28);

  ctx.fillStyle = '#4b3828';
  ctx.font = '13px sans-serif';
  drawWrappedText(ctx, buff.description, rect.x + 14, rect.y + 38, rect.width - 28, 17, 2);
};

export const dailyBuffScene = {
  draw(ctx, state, layout) {
    const options = getDailyOptions();

    drawButton(ctx, layout.dailyBackButton, '返回');

    ctx.fillStyle = '#4b2e24';
    ctx.font = 'bold 28px serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('今日构筑', layout.width / 2, layout.height * 0.15);

    ctx.fillStyle = 'rgba(75, 46, 36, 0.74)';
    ctx.font = '13px sans-serif';
    drawFittedText(ctx, `${getTodayKey()} · 选择 1 个本局增益`, layout.width / 2, layout.height * 0.15 + 32, layout.width - 36);

    options.forEach((buff, index) => {
      const rect = layout.dailyBuffCards[index];
      if (rect) drawBuffCard(ctx, buff, rect);
    });
  },

  handleTouch(state, layout, point, type) {
    if (type !== 'start') return true;

    if (pointInRect(point, layout.dailyBackButton)) {
      goHome(state);
      return true;
    }

    const options = getDailyOptions();
    const index = layout.dailyBuffCards.findIndex((rect) => pointInRect(point, rect));
    const buff = options[index];

    if (buff) {
      chooseDailyBuff(state, buff.id);
      return true;
    }

    return true;
  },
};