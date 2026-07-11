import { getEnemyStat } from '../config/enemies';
import { getEnemies } from '../core/selectors';
import { getEnemyPoint } from '../systems/board';

const getMotionSeed = (id) => Number(String(id).split('_').pop()) || 0;

const enemyCharMap = {
  scout: '骑', runner: '骑', raider: '弓', shield: '盾',
  brute: '甲', elite: '术', boss: '将', warlord: '帅',
};

const drawHealthBar = (ctx, x, y, width, percent) => {
  ctx.fillStyle = 'rgba(42, 28, 24, 0.78)';
  ctx.fillRect(x, y, width, 5);
  ctx.fillStyle = percent > 0.45 ? '#6f8f44' : '#9b3430';
  ctx.fillRect(x, y, width * Math.max(0, percent), 5);
};

const drawEffectLabel = (ctx, effect, alpha) => {
  if (!effect.label) return;

  const progress = 1 - alpha;
  const point = effect.from || effect.to;

  ctx.save();
  ctx.globalAlpha = Math.min(1, alpha + 0.15);
  ctx.fillStyle = 'rgba(35, 25, 19, 0.66)';
  ctx.fillRect(point.x - 32, point.y - 34 - progress * 18, 64, 22);
  ctx.fillStyle = '#f7dfaa';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(effect.label, point.x, point.y - 23 - progress * 18);
  ctx.restore();
};

const drawEnemyStatus = (ctx, enemy, size) => {
  const status = enemy.status || {};
  let offsetX = 0;

  if (status.stunMs) {
    ctx.strokeStyle = '#d8a442';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(offsetX, -size * 0.58, size * 0.34, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#f5df9a';
    ctx.font = `bold ${Math.floor(size * 0.28)}px serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('晕', offsetX, -size * 0.58);
    offsetX += size * 0.42;
  }

  if (status.slowMs) {
    ctx.fillStyle = 'rgba(70, 130, 220, 0.7)';
    ctx.fillRect(-size * 0.22 + offsetX, -size * 0.72, size * 0.44, size * 0.32);
    ctx.fillStyle = '#b0d4f1';
    ctx.font = `bold ${Math.floor(size * 0.22)}px serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('缓', offsetX, -size * 0.58);
  }
};

const drawEnemyTrait = (ctx, enemy, size) => {
  const stat = getEnemyStat(enemy.type);
  if (!stat.trait) return;

  if (stat.trait.type === 'charge' && enemy.chargeRemaining > 0) {
    ctx.fillStyle = 'rgba(220, 80, 50, 0.85)';
    ctx.fillRect(-size * 0.2, -size / 2 - 16, size * 0.4, 12);
    ctx.fillStyle = '#fff';
    ctx.font = `bold ${Math.floor(size * 0.2)}px serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('冲', 0, -size / 2 - 10);
  }

  if (stat.trait.type === 'armor') {
    ctx.fillStyle = 'rgba(80, 140, 200, 0.8)';
    ctx.fillRect(-size * 0.2, -size / 2 - 16, size * 0.4, 12);
    ctx.fillStyle = '#fff';
    ctx.font = `bold ${Math.floor(size * 0.2)}px serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('盾', 0, -size / 2 - 10);
  }

  if (stat.trait.type === 'deathSlow') {
    ctx.fillStyle = 'rgba(140, 80, 200, 0.8)';
    ctx.fillRect(-size * 0.2, -size / 2 - 16, size * 0.4, 12);
    ctx.fillStyle = '#fff';
    ctx.font = `bold ${Math.floor(size * 0.2)}px serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('咒', 0, -size / 2 - 10);
  }

  if (stat.trait.type === 'aura') {
    ctx.fillStyle = 'rgba(200, 120, 50, 0.8)';
    ctx.fillRect(-size * 0.2, -size / 2 - 16, size * 0.4, 12);
    ctx.fillStyle = '#fff';
    ctx.font = `bold ${Math.floor(size * 0.2)}px serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('威', 0, -size / 2 - 10);
  }
};

export const drawEnemies = (ctx, state, layout) => {
  getEnemies(state).forEach((enemy) => {
    const stat = getEnemyStat(enemy.type);
    const point = getEnemyPoint(layout, enemy, state.board.pathCells);
    const baseSize = stat.radius ? stat.radius * 0.8 : layout.board.cellSize * 0.38;
    const size = enemy.type === 'boss' || enemy.type === 'warlord'
      ? layout.board.cellSize * 0.52
      : baseSize;
    const seed = getMotionSeed(enemy.id);
    const walking = !enemy.status || !enemy.status.stunMs;
    const motionScale = layout.motionScale || 1;
    const step = walking ? Math.sin(state.time / 150 + seed) * motionScale : 0;
    const bob = walking ? Math.abs(step) * -1.8 : 0;

    ctx.save();
    ctx.translate(point.x, point.y + bob);
    ctx.rotate(step * 0.045);

    ctx.fillStyle = 'rgba(34, 24, 20, 0.2)';
    ctx.fillRect(-size / 2 + 3, size / 2 - 2, size - 2, 5);

    ctx.fillStyle = enemy.hitFlashMs > 0 ? '#f2e3c2' : stat.color;
    ctx.fillRect(-size / 2, -size / 2, size, size);
    ctx.fillStyle = 'rgba(20, 18, 16, 0.88)';
    ctx.fillRect(-size / 2 + 5, -size / 2 + 5, size - 10, size - 10);

    ctx.fillStyle = '#d2b376';
    ctx.font = `${Math.floor(size * 0.42)}px serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(enemyCharMap[enemy.type] || '卒', 0, 1);

    drawHealthBar(ctx, -size / 2, -size / 2 - 10, size, enemy.hp / enemy.maxHp);
    drawEnemyTrait(ctx, enemy, size);
    drawEnemyStatus(ctx, enemy, size);
    ctx.restore();
  });

  state.effects
    .filter((effect) => (
      effect.type === 'hitLine' ||
      effect.type === 'pierceLine' ||
      effect.type === 'splashRing' ||
      effect.type === 'cleaveArc' ||
      effect.type === 'stunBurst' ||
      effect.type === 'virtueAura' ||
      effect.type === 'arrowRain' ||
      effect.type === 'dragonPierce' ||
      effect.type === 'chargeShock'
    ))
    .forEach((effect) => {
    const alpha = effect.life / effect.maxLife;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = effect.color;
    ctx.fillStyle = effect.color;
    drawEffectLabel(ctx, effect, alpha);

    if (effect.type === 'stunBurst' || effect.type === 'virtueAura') {
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(effect.from.x, effect.from.y, effect.radius * (1.08 - alpha * 0.25), 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      return;
    }

    if (effect.type === 'arrowRain') {
      ctx.lineWidth = 2;
      for (let index = -2; index <= 2; index += 1) {
        ctx.beginPath();
        ctx.moveTo(effect.to.x + index * 8, effect.to.y - 28);
        ctx.lineTo(effect.to.x + index * 4, effect.to.y + 10);
        ctx.stroke();
      }
      ctx.restore();
      return;
    }

    if (effect.type === 'dragonPierce' || effect.type === 'chargeShock') {
      ctx.lineWidth = effect.type === 'dragonPierce' ? 7 : 5;
      ctx.beginPath();
      ctx.moveTo(effect.from.x, effect.from.y);
      ctx.lineTo(effect.to.x, effect.to.y);
      ctx.stroke();
      ctx.restore();
      return;
    }

    if (effect.type === 'splashRing') {
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(effect.to.x, effect.to.y, effect.radius * (1.1 - alpha * 0.3), 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      return;
    }

    if (effect.type === 'cleaveArc') {
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(effect.to.x, effect.to.y, effect.radius * 0.72, Math.PI * 0.12, Math.PI * 0.9);
      ctx.stroke();
      ctx.restore();
      return;
    }

    ctx.lineWidth = effect.type === 'pierceLine' ? 5 : 3;
    ctx.beginPath();
    ctx.moveTo(effect.from.x, effect.from.y);
    ctx.lineTo(effect.to.x, effect.to.y);
    ctx.stroke();

    if (effect.type === 'pierceLine') {
      ctx.globalAlpha = alpha * 0.45;
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.moveTo(effect.from.x, effect.from.y);
      ctx.lineTo(effect.to.x, effect.to.y);
      ctx.stroke();
    }

    ctx.restore();
  });
};
