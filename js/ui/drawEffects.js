import { parseCellKey } from '../config/board';
import { getCellCenter } from '../systems/board';

const toneColor = {
  damage: '#f3dfb6',
  skill: '#f2c45c',
  reward: '#ffd36a',
  warning: '#f08a5a',
};

const easeOut = (t) => 1 - Math.pow(1 - t, 3);

const drawFloatText = (ctx, effect) => {
  const alpha = Math.max(0, effect.life / effect.maxLife);
  const progress = 1 - alpha;
  const y = effect.point.y - 18 - progress * 22;

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = 'rgba(35, 25, 19, 0.62)';
  ctx.fillRect(effect.point.x - 28, y - 12, 56, 22);
  ctx.fillStyle = toneColor[effect.tone] || toneColor.damage;
  ctx.font = `bold ${effect.tone === 'reward' ? 14 : 13}px sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(effect.text, effect.point.x, y);
  ctx.restore();
};

const drawBaoziFly = (ctx, effect, layout) => {
  const progress = easeOut(1 - effect.life / effect.maxLife);
  const target = {
    x: layout.hud.x + 46,
    y: layout.hud.y + 18,
  };
  const x = effect.from.x + (target.x - effect.from.x) * progress;
  const y = effect.from.y + (target.y - effect.from.y) * progress - Math.sin(progress * Math.PI) * 24;

  ctx.save();
  ctx.globalAlpha = Math.max(0, effect.life / effect.maxLife);
  ctx.fillStyle = '#f2c45c';
  ctx.beginPath();
  ctx.arc(x, y, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5a3426';
  ctx.font = 'bold 10px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('+', x, y);
  ctx.restore();
};

const drawAdouHit = (ctx, effect) => {
  const alpha = Math.max(0, effect.life / effect.maxLife);
  const progress = 1 - alpha;

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = 'rgba(155, 52, 48, 0.22)';
  ctx.beginPath();
  ctx.arc(effect.point.x, effect.point.y, 24 + progress * 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f08a5a';
  ctx.font = 'bold 16px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(effect.text, effect.point.x, effect.point.y - 22 - progress * 16);
  ctx.restore();
};

const drawHeroSummon = (ctx, effect, layout) => {
  const alpha = Math.max(0, effect.life / effect.maxLife);
  const progress = 1 - alpha;
  const { row, col } = parseCellKey(effect.cellKey);
  const point = getCellCenter(layout, row, col);
  const radius = layout.board.cellSize * (0.55 + progress * 0.8);

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = `rgba(216, 164, 66, ${0.12 + 0.18 * alpha})`;
  ctx.beginPath();
  ctx.arc(point.x, point.y, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#d8a442';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(point.x, point.y, radius * 0.75, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#f7dfaa';
  ctx.font = 'bold 22px serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(effect.text, point.x, point.y - 28 - progress * 20);
  ctx.restore();
};

const drawItemBurst = (ctx, effect) => {
  const alpha = Math.max(0, effect.life / effect.maxLife);
  const progress = 1 - alpha;
  const radius = 22 + progress * 42;

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = `${effect.color}33`;
  ctx.beginPath();
  ctx.arc(effect.point.x, effect.point.y, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = effect.color;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(effect.point.x, effect.point.y, radius * 0.72, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#f7dfaa';
  ctx.font = 'bold 16px serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(effect.text, effect.point.x, effect.point.y - 28 - progress * 18);
  ctx.restore();
};

export const drawEffects = (ctx, state, layout) => {
  state.effects.forEach((effect) => {
    if (effect.type === 'floatText') drawFloatText(ctx, effect);
    if (effect.type === 'baoziFly') drawBaoziFly(ctx, effect, layout);
    if (effect.type === 'adouHit') drawAdouHit(ctx, effect);
    if (effect.type === 'heroSummon') drawHeroSummon(ctx, effect, layout);
    if (effect.type === 'itemBurst') drawItemBurst(ctx, effect);
  });
};