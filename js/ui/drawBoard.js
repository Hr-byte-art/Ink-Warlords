import { cellKey, parseCellKey } from '../config/board';
import { getEnemyStat } from '../config/enemies';
import { getUnitStat } from '../config/units';
import { getCellCenter, getCellRect, getPathPoints, isPathCell } from '../systems/board';

const drawPixelRect = (ctx, rect, fill, stroke) => {
  ctx.fillStyle = fill;
  ctx.fillRect(Math.round(rect.x), Math.round(rect.y), Math.round(rect.width), Math.round(rect.height));

  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 2;
    ctx.strokeRect(Math.round(rect.x) + 1, Math.round(rect.y) + 1, Math.round(rect.width) - 2, Math.round(rect.height) - 2);
  }
};

const getHintColor = (hint) => {
  if (hint === 'valid') return 'rgba(79, 134, 77, 0.5)';
  if (hint === 'merge') return 'rgba(188, 145, 49, 0.56)';
  if (hint === 'unlock') return 'rgba(74, 115, 150, 0.56)';
  if (hint === 'invalid' || hint === 'blocked') return 'rgba(158, 54, 48, 0.55)';

  return null;
};

const getRangePreview = (state, layout) => {
  if (state.drag) {
    const item = state.units[state.drag.itemId] || state.tools[state.drag.itemId];
    if (!item || item.kind === 'shovel') return null;

    const key = state.ui.hoverCellKey;
    if (!key || state.ui.placementHint === 'invalid' || state.ui.placementHint === 'blocked') return null;

    const { row, col } = parseCellKey(key);
    return {
      unit: item,
      center: getCellCenter(layout, row, col),
    };
  }

  const selected = state.ui.selectedUnitId ? state.units[state.ui.selectedUnitId] : null;
  if (!selected || selected.position.type !== 'board') return null;

  const { row, col } = parseCellKey(selected.position.cellKey);
  return {
    unit: selected,
    center: getCellCenter(layout, row, col),
  };
};

const drawRangePreview = (ctx, state, layout) => {
  const preview = getRangePreview(state, layout);
  if (!preview) return;

  const stat = getUnitStat(preview.unit.type);
  const radius = stat.range * layout.board.cellSize;

  ctx.save();
  ctx.globalAlpha = 0.22;
  ctx.fillStyle = stat.color;
  ctx.beginPath();
  ctx.arc(preview.center.x, preview.center.y, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 0.7;
  ctx.strokeStyle = stat.color;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(preview.center.x, preview.center.y, radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
};

const getCellRectForBoard = (board, row, col) => ({
  x: board.x + col * board.cellSize,
  y: board.y + row * board.cellSize,
  width: board.cellSize,
  height: board.cellSize,
});

const getPathPointsForBoard = (board, pathCells) => pathCells.map((key) => {
  const { row, col } = parseCellKey(key);
  const rect = getCellRectForBoard(board, row, col);
  return {
    x: rect.x + rect.width / 2,
    y: rect.y + rect.height / 2,
  };
});

const drawAiUnits = (ctx, layout, state) => {
  if (!state.ai || !state.ai.units) return;

  Object.values(state.ai.units).forEach((unit) => {
    if (unit.position.type !== 'board') return;

    const { row, col } = parseCellKey(unit.position.cellKey);
    const rect = getCellRectForBoard(layout.enemyBoard, row, col);
    const stat = getUnitStat(unit.type);
    const size = rect.width * 0.78;

    ctx.save();
    ctx.fillStyle = stat.color || '#a04030';
    ctx.fillRect(rect.x + rect.width / 2 - size / 2, rect.y + rect.height / 2 - size / 2, size, size);

    ctx.fillStyle = 'rgba(20, 18, 16, 0.88)';
    ctx.fillRect(rect.x + rect.width / 2 - size / 2 + 3, rect.y + rect.height / 2 - size / 2 + 3, size - 6, size - 6);

    ctx.fillStyle = '#e8a090';
    ctx.font = `bold ${Math.floor(size * 0.38)}px serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(unit.type, rect.x + rect.width / 2, rect.y + rect.height / 2 + 1);
    ctx.restore();
  });
};

const drawAiEnemyBase = (ctx, layout, state) => {
  if (!state.ai || !state.ai.enemyBase) return;

  const eb = layout.enemyBoard;
  const base = state.ai.enemyBase;
  const percent = base.hp / base.maxHp;

  const barY = eb.y - 24;
  const barWidth = eb.width;
  const barX = eb.x;

  ctx.save();
  ctx.fillStyle = 'rgba(72, 28, 22, 0.3)';
  ctx.fillRect(barX, barY, barWidth, 14);
  ctx.fillStyle = '#9b3430';
  ctx.fillRect(barX, barY, barWidth * percent, 14);
  ctx.fillStyle = '#f7e5bf';
  ctx.font = 'bold 11px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`敌营 ${base.hp}/${base.maxHp}`, barX + barWidth / 2, barY + 7);
  ctx.restore();
};

const drawPlayerEnemies = (ctx, layout, state) => {
  if (!state.ai || !state.ai.enemies) return;

  const enemies = state.ai.enemies;
  const pathCells = state.enemyBoard?.pathCells || state.board.pathCells;
  const board = layout.enemyBoard;

  Object.values(enemies).forEach((enemy) => {
    const points = getPathPointsForBoard(board, pathCells);
    const totalLen = points.length > 1 ? points.reduce((sum, p, i) => {
      if (i === 0) return 0;
      const dx = p.x - points[i - 1].x;
      const dy = p.y - points[i - 1].y;
      return sum + Math.sqrt(dx * dx + dy * dy);
    }, 0) : 1;

    const dist = enemy.distance || 0;
    const ratio = Math.min(1, dist / totalLen);
    const idx = Math.min(points.length - 1, Math.floor(ratio * (points.length - 1)));
    const point = points[idx] || { x: board.x, y: board.y };

    const stat = getEnemyStat(enemy.type);
    const size = board.cellSize * 0.32;
    const seed = (enemy.id || '').split('_').pop() || 0;
    const step = Math.sin(state.time / 150 + Number(seed)) * 0.8;

    ctx.save();
    ctx.translate(point.x, point.y + step * -1.5);
    ctx.rotate(step * 0.04);

    ctx.fillStyle = enemy.hitFlashMs > 0 ? '#f2e3c2' : (stat?.color || '#5a9a5a');
    ctx.fillRect(-size / 2, -size / 2, size, size);
    ctx.fillStyle = 'rgba(20, 18, 16, 0.88)';
    ctx.fillRect(-size / 2 + 3, -size / 2 + 3, size - 6, size - 6);

    ctx.fillStyle = '#a8d4a8';
    ctx.font = `${Math.floor(size * 0.4)}px serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(stat?.name || '卒', 0, 1);

    ctx.fillStyle = 'rgba(42, 28, 24, 0.78)';
    ctx.fillRect(-size / 2, -size / 2 - 8, size, 4);
    ctx.fillStyle = enemy.hp / enemy.maxHp > 0.45 ? '#6f8f44' : '#9b3430';
    ctx.fillRect(-size / 2, -size / 2 - 8, size * Math.max(0, enemy.hp / enemy.maxHp), 4);

    if (stat && stat.trait) {
      let label = null;
      let color = null;
      if (stat.trait.type === 'charge' && enemy.chargeRemaining > 0) {
        label = '冲';
        color = 'rgba(220, 80, 50, 0.85)';
      } else if (stat.trait.type === 'armor') {
        label = '盾';
        color = 'rgba(80, 140, 200, 0.8)';
      } else if (stat.trait.type === 'deathSlow') {
        label = '咒';
        color = 'rgba(140, 80, 200, 0.8)';
      } else if (stat.trait.type === 'aura') {
        label = '威';
        color = 'rgba(200, 120, 50, 0.8)';
      }
      if (label) {
        ctx.fillStyle = color;
        ctx.fillRect(-size * 0.2, size / 2 + 2, size * 0.4, 12);
        ctx.fillStyle = '#fff';
        ctx.font = `bold ${Math.floor(size * 0.22)}px serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, 0, size / 2 + 8);
      }
    }

    const status = enemy.status || {};
    if (status.slowMs > 0) {
      ctx.fillStyle = 'rgba(70, 130, 220, 0.7)';
      ctx.font = `bold ${Math.floor(size * 0.22)}px serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('缓', size / 2 + 6, 0);
    }

    ctx.restore();
  });
};

const drawAiEffects = (ctx, state, layout) => {
  if (!state.ai || !state.ai.effects) return;

  state.ai.effects.forEach((effect) => {
    const alpha = effect.life / effect.maxLife;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = effect.color;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(effect.from.x, effect.from.y);
    ctx.lineTo(effect.to.x, effect.to.y);
    ctx.stroke();
    ctx.restore();
  });

  state.ai.effects = state.ai.effects.filter((e) => {
    e.life -= 16;
    return e.life > 0;
  });
};

const drawBoardGrid = (ctx, layout, board, state, isEnemy = false) => {
  const pathCells = isEnemy ? state.enemyBoard?.pathCells || [] : state.board.pathCells;
  const unlockedCells = isEnemy ? state.enemyBoard?.unlocked || [] : state.board.unlocked;

  ctx.save();

  ctx.fillStyle = isEnemy ? 'rgba(80, 35, 30, 0.18)' : 'rgba(55, 42, 31, 0.14)';
  ctx.fillRect(board.x - 8, board.y - 8, board.width + 16, board.height + 16);

  for (let row = 0; row < board.rows; row += 1) {
    for (let col = 0; col < board.cols; col += 1) {
      const key = cellKey(row, col);
      const unlocked = unlockedCells.includes(key);
      const path = pathCells.includes(key);
      const rect = getCellRectForBoard(board, row, col);

      drawPixelRect(
        ctx,
        {
          x: rect.x + 2,
          y: rect.y + 2,
          width: rect.width - 4,
          height: rect.height - 4,
        },
        path ? 'rgba(91, 55, 38, 0.5)' : unlocked ? 'rgba(239, 225, 193, 0.86)' : 'rgba(72, 70, 66, 0.42)',
        path ? 'rgba(80, 35, 24, 0.55)' : unlocked ? 'rgba(53, 39, 29, 0.45)' : 'rgba(38, 36, 34, 0.5)'
      );

      if (!isEnemy && state.ui.hoverCellKey === key && state.ui.placementHint) {
        const color = getHintColor(state.ui.placementHint);
        if (color) {
          ctx.fillStyle = color;
          ctx.fillRect(rect.x + 4, rect.y + 4, rect.width - 8, rect.height - 8);
        }
      }

      if (path) {
        ctx.fillStyle = 'rgba(245, 219, 165, 0.72)';
        ctx.font = `${Math.floor(rect.width * 0.2)}px serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('路', rect.x + rect.width / 2, rect.y + rect.height / 2);
      }

      if (!unlocked && !path) {
        ctx.fillStyle = 'rgba(45, 43, 40, 0.42)';
        ctx.font = `${Math.floor(rect.width * 0.22)}px serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('封', rect.x + rect.width / 2, rect.y + rect.height / 2);
      }
    }
  }

  const points = getPathPointsForBoard(board, pathCells);
  ctx.strokeStyle = isEnemy ? 'rgba(160, 60, 50, 0.55)' : 'rgba(120, 31, 31, 0.55)';
  ctx.lineWidth = 5;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.beginPath();
  points.forEach((point, index) => {
    if (index === 0) {
      ctx.moveTo(point.x, point.y);
    } else {
      ctx.lineTo(point.x, point.y);
    }
  });
  ctx.stroke();

  ctx.fillStyle = 'rgba(245, 219, 165, 0.9)';
  ctx.font = '12px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  if (points[0]) ctx.fillText('入口', points[0].x, points[0].y - board.cellSize * 0.32);
  if (points[points.length - 1]) ctx.fillText(isEnemy ? '敌营' : '阿斗', points[points.length - 1].x, points[points.length - 1].y + board.cellSize * 0.32);

  ctx.restore();
};

const drawDivider = (ctx, layout) => {
  const eb = layout.enemyBoard;
  const pb = layout.board;
  if (!eb || !pb) return;

  const dividerY = eb.y + eb.height + (pb.y - eb.y - eb.height) / 2;
  const dividerWidth = pb.width + 40;
  const dividerX = pb.x - 20;

  ctx.save();

  ctx.fillStyle = 'rgba(60, 40, 30, 0.3)';
  ctx.fillRect(dividerX, dividerY - 8, dividerWidth, 16);

  ctx.strokeStyle = 'rgba(120, 80, 60, 0.6)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(dividerX, dividerY);
  ctx.lineTo(dividerX + dividerWidth, dividerY);
  ctx.stroke();

  ctx.fillStyle = 'rgba(180, 100, 80, 0.8)';
  ctx.font = 'bold 28px serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('斗', dividerX + dividerWidth / 2, dividerY);

  ctx.restore();
};

export const drawBoard = (ctx, state, layout) => {
  ctx.save();

  const isEndless = state.endless && state.endless.isEndless;

  // 无尽模式：单人模式，不显示AI相关内容
  if (!isEndless) {
    drawAiEnemyBase(ctx, layout, state);
    drawBoardGrid(ctx, layout, layout.enemyBoard, state, true);
    drawAiUnits(ctx, layout, state);
    drawPlayerEnemies(ctx, layout, state);
    drawAiEffects(ctx, state, layout);
    drawDivider(ctx, layout);
  }

  drawBoardGrid(ctx, layout, layout.board, state, false);
  drawRangePreview(ctx, state, layout);

  ctx.restore();
};