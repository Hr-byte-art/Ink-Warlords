import { getUnitStat } from '../config/units';
import { getSkillConfig } from '../config/skills';
import { getBenchItems, getBoardUnits } from '../core/selectors';
import { getCellCenter, getBenchItemRect } from '../systems/board';
import { parseCellKey } from '../config/board';
import { getUnitLevel, getUnitExp, getExpToNextLevel, getExpProgress } from '../systems/leveling';
import { getItemConfig } from '../config/items';

const getMotionSeed = (id) => Number(String(id).split('_').pop()) || 0;

const getAttackPulse = (unit, stat) => {
  if (!stat.interval || !unit.cooldown) return 0;

  const cooldownRate = Math.max(0, Math.min(1, unit.cooldown / stat.interval));

  return Math.max(0, (cooldownRate - 0.78) / 0.22);
};

const drawUnitCard = (ctx, unit, rect, options = {}) => {
  const stat = getUnitStat(unit.type);
  const alpha = options.alpha || 1;
  const pulse = options.pulse || 0;
  const scale = options.scale || 1;
  const rotate = options.rotate || 0;
  const floatY = options.floatY || 0;
  const attackPulse = options.attackPulse || 0;
  const centerX = rect.x + rect.width / 2;
  const centerY = rect.y + rect.height / 2;

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(centerX, centerY + floatY);
  ctx.rotate(rotate);
  ctx.scale(scale, scale);
  ctx.translate(-centerX, -centerY);

  if (options.heroGlow) {
    ctx.fillStyle = `rgba(216, 164, 66, ${0.14 + 0.12 * options.heroGlow})`;
    ctx.fillRect(rect.x - 7, rect.y - 7, rect.width + 14, rect.height + 14);
  }

  if (attackPulse > 0) {
    ctx.fillStyle = `rgba(138, 48, 41, ${0.18 * attackPulse})`;
    ctx.fillRect(rect.x - 5, rect.y - 5, rect.width + 10, rect.height + 10);
  }

  ctx.fillStyle = 'rgba(37, 26, 20, 0.18)';
  ctx.fillRect(rect.x + 4, rect.y + 5, rect.width, rect.height);
  if (pulse > 0) {
    ctx.fillStyle = `rgba(232, 185, 72, ${0.28 * pulse})`;
    ctx.fillRect(rect.x - 6, rect.y - 6, rect.width + 12, rect.height + 12);
  }
  ctx.fillStyle = stat.color;
  ctx.fillRect(rect.x, rect.y, rect.width, rect.height);
  ctx.fillStyle = 'rgba(255, 248, 222, 0.9)';
  ctx.fillRect(rect.x + 4, rect.y + 4, rect.width - 8, rect.height - 8);
  ctx.strokeStyle = options.selected ? '#f2c45c' : 'rgba(31, 24, 20, 0.8)';
  ctx.lineWidth = options.selected ? 4 : 2;
  ctx.strokeRect(rect.x + 2, rect.y + 2, rect.width - 4, rect.height - 4);

  ctx.fillStyle = stat.color;
  ctx.font = `bold ${Math.floor(rect.width * (unit.type.length > 1 ? 0.32 : 0.48))}px serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(unit.type, rect.x + rect.width / 2, rect.y + rect.height / 2 + 1);

  // 显示等级（左上角）
  const level = getUnitLevel(unit);
  if (level > 1) {
    ctx.fillStyle = '#d8a442';
    ctx.font = `bold ${Math.floor(rect.width * 0.2)}px sans-serif`;
    ctx.textAlign = 'left';
    ctx.fillText(`Lv${level}`, rect.x + 6, rect.y + 12);
  }

  // 显示经验条（底部）
  const expProgress = getExpProgress(unit);
  if (expProgress > 0 && level < 5) {
    const barY = rect.y + rect.height - 8;
    const barWidth = rect.width - 16;
    const barHeight = 3;

    ctx.fillStyle = 'rgba(42, 31, 23, 0.45)';
    ctx.fillRect(rect.x + 8, barY, barWidth, barHeight);
    ctx.fillStyle = '#5a9a3a';
    ctx.fillRect(rect.x + 8, barY, barWidth * expProgress, barHeight);
  }

  ctx.fillStyle = 'rgba(31, 24, 20, 0.55)';
  ctx.font = `${Math.floor(rect.width * 0.16)}px sans-serif`;
  ctx.textAlign = 'right';
  ctx.fillText(`${stat.atk}`, rect.x + rect.width - 10, rect.y + rect.height - 9);

  if (stat.skillId) {
    const skill = getSkillConfig(stat.skillId);
    const cooldownPercent = skill
      ? Math.max(0, Math.min(1, (unit.skillCooldown || 0) / skill.cooldown))
      : 0;

    ctx.fillStyle = cooldownPercent > 0 ? 'rgba(88, 69, 45, 0.72)' : '#d8a442';
    ctx.font = `bold ${Math.floor(rect.width * 0.18)}px sans-serif`;
    ctx.textAlign = 'left';
    ctx.fillText('技', rect.x + 11, rect.y + 12);

    if (cooldownPercent > 0) {
      ctx.fillStyle = 'rgba(42, 31, 23, 0.45)';
      ctx.fillRect(rect.x + 7, rect.y + rect.height - 6, rect.width - 14, 3);
      ctx.fillStyle = '#d8a442';
      ctx.fillRect(rect.x + 7, rect.y + rect.height - 6, (rect.width - 14) * (1 - cooldownPercent), 3);
    }
  }
  ctx.restore();
};

const drawShovelCard = (ctx, tool, rect, options = {}) => {
  const alpha = options.alpha || 1;

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#5b5a52';
  ctx.fillRect(rect.x, rect.y, rect.width, rect.height);
  ctx.fillStyle = 'rgba(235, 224, 197, 0.92)';
  ctx.fillRect(rect.x + 4, rect.y + 4, rect.width - 8, rect.height - 8);
  ctx.strokeStyle = 'rgba(31, 24, 20, 0.8)';
  ctx.lineWidth = 2;
  ctx.strokeRect(rect.x + 2, rect.y + 2, rect.width - 4, rect.height - 4);

  ctx.fillStyle = '#5b5a52';
  ctx.font = `bold ${Math.floor(rect.width * 0.42)}px serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(tool.type, rect.x + rect.width / 2, rect.y + rect.height / 2 - 3);

  ctx.font = `${Math.floor(rect.width * 0.15)}px sans-serif`;
  ctx.fillText('开地', rect.x + rect.width / 2, rect.y + rect.height - 9);
  ctx.restore();
};

const drawBenchItem = (ctx, item, rect, options) => {
  if (item.kind === 'shovel') {
    drawShovelCard(ctx, item, rect, options);
    return;
  }

  drawUnitCard(ctx, item, rect, options);
};

const getMergePulse = (state, unitId) => {
  const recent = state.ui.recentMerge;
  if (!recent || recent.unitId !== unitId) return 0;

  return recent.life / recent.maxLife;
};

export const drawUnits = (ctx, state, layout) => {
  getBoardUnits(state).forEach((unit) => {
    const grid = parseCellKey(unit.position.cellKey);
    const center = getCellCenter(layout, grid.row, grid.col);
    const size = layout.board.cellSize * 0.72;
    const stat = getUnitStat(unit.type);
    const seed = getMotionSeed(unit.id);
    const idle = Math.sin(state.time / 360 + seed);
    const heroIdle = stat.skillId ? Math.sin(state.time / 260 + seed * 0.7) : 0;
    const attackPulse = getAttackPulse(unit, stat);
    const motionScale = layout.motionScale || 1;

    drawUnitCard(ctx, unit, {
      x: center.x - size / 2,
      y: center.y - size / 2,
      width: size,
      height: size,
    }, {
      alpha: state.drag && state.drag.itemId === unit.id ? 0.35 : 1,
      selected: state.ui.selectedUnitId === unit.id,
      pulse: getMergePulse(state, unit.id),
      floatY: (idle * 1.4 - attackPulse * 2) * motionScale,
      rotate: idle * 0.025 * motionScale,
      scale: 1 + (Math.abs(idle) * 0.018 + attackPulse * 0.08) * motionScale,
      attackPulse: attackPulse * motionScale,
      heroGlow: stat.skillId ? (0.5 + heroIdle * 0.5) * motionScale : 0,
    });
  });

  getBenchItems(state).forEach((item, index) => {
    const rect = getBenchItemRect(layout, index);

    drawBenchItem(ctx, item, rect, {
      alpha: state.drag && state.drag.itemId === item.id ? 0.35 : 1,
    });
  });

  if (state.drag) {
    if (state.drag.kind === 'fragment') {
      const fragmentConfig = getItemConfig(state.drag.itemId);
      if (fragmentConfig) {
        const size = layout.board.cellSize * 0.7;
        const x = state.drag.x - size / 2;
        const y = state.drag.y - size / 2;

        ctx.save();
        ctx.globalAlpha = 0.9;
        ctx.fillStyle = fragmentConfig.color;
        ctx.fillRect(x, y, size, size);
        ctx.strokeStyle = '#f3dfb6';
        ctx.lineWidth = 2;
        ctx.strokeRect(x + 1, y + 1, size - 2, size - 2);

        ctx.fillStyle = '#4b3828';
        ctx.font = `bold ${Math.floor(size * 0.5)}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(fragmentConfig.name, state.drag.x, state.drag.y);
        ctx.restore();
      }
    } else {
      const item = state.units[state.drag.itemId] || state.tools[state.drag.itemId];
      if (item) {
        const size = layout.board.cellSize * 0.76;
        drawBenchItem(ctx, item, {
          x: state.drag.x - size / 2,
          y: state.drag.y - size / 2,
          width: size,
          height: size,
        }, {
          alpha: 0.86,
          scale: 1 + 0.05 * (layout.motionScale || 1),
          rotate: Math.sin(state.time / 120) * 0.035 * (layout.motionScale || 1),
          floatY: -2 * (layout.motionScale || 1),
        });
      }
    }
  }
};