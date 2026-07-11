import { levels } from '../config/levels';
import { goHome, requestStartLevel } from '../core/commands';
import { pointInRect } from '../systems/board';
import { drawFittedText, drawWrappedText } from '../ui/text';

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

const getPageCount = (layout) => Math.max(1, Math.ceil(levels.length / layout.levelPageSize));

const getCurrentPage = (state, layout) => clamp(state.ui.levelPage || 0, 0, getPageCount(layout) - 1);

const getPageLevels = (state, layout) => {
  const page = getCurrentPage(state, layout);
  const start = page * layout.levelPageSize;

  return levels.slice(start, start + layout.levelPageSize).map((level, pageIndex) => ({
    level,
    pageIndex,
    levelIndex: start + pageIndex,
  }));
};

const setPage = (state, layout, page) => {
  state.ui.levelPage = clamp(page, 0, getPageCount(layout) - 1);
};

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

const drawLevelCard = (ctx, state, level, rect, levelIndex) => {
  const unlocked = state.unlockedLevels.includes(level.id);
  const selected = state.currentLevelId === level.id;
  const record = state.progress.completedLevels[level.id];
  const stars = record ? '★'.repeat(record.stars).padEnd(3, '☆') : '☆☆☆';
  const difficulty = level.difficulty ? `难度 ${level.difficulty}` : '';

  ctx.fillStyle = selected ? 'rgba(245, 226, 185, 0.95)' : 'rgba(238, 220, 184, 0.82)';
  ctx.fillRect(rect.x, rect.y, rect.width, rect.height);
  ctx.strokeStyle = selected ? '#8a3029' : 'rgba(68, 48, 34, 0.45)';
  ctx.lineWidth = selected ? 3 : 2;
  ctx.strokeRect(rect.x, rect.y, rect.width, rect.height);

  ctx.fillStyle = unlocked ? '#4b2e24' : 'rgba(70, 60, 52, 0.58)';
  ctx.font = 'bold 17px sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  drawFittedText(ctx, `${levelIndex + 1}. ${level.name}`, rect.x + 14, rect.y + 9, rect.width - 126);

  ctx.font = '12px sans-serif';
  ctx.fillStyle = unlocked ? '#6a4a37' : 'rgba(70, 60, 52, 0.54)';
  drawWrappedText(ctx, level.description, rect.x + 14, rect.y + 31, rect.width - 28, 14, 2);

  ctx.textAlign = 'right';
  ctx.fillStyle = unlocked ? '#8a3029' : '#6f665c';
  ctx.font = '12px sans-serif';
  ctx.fillText(difficulty, rect.x + rect.width - 14, rect.y + 34);

  ctx.font = '13px sans-serif';
  ctx.fillText(unlocked ? stars : '未解锁', rect.x + rect.width - 14, rect.y + 12);
};

export const levelSelectScene = {
  draw(ctx, state, layout) {
    const page = getCurrentPage(state, layout);
    const pageCount = getPageCount(layout);

    drawButton(ctx, layout.levelBackButton, '返回');

    ctx.fillStyle = '#4b2e24';
    ctx.font = 'bold 28px serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('选择关卡', layout.width / 2, layout.height * 0.13);

    ctx.fillStyle = 'rgba(75, 46, 36, 0.72)';
    ctx.font = '13px sans-serif';
    ctx.fillText(`第 ${page + 1} / ${pageCount} 页`, layout.width / 2, layout.height * 0.13 + 30);

    getPageLevels(state, layout).forEach(({ level, pageIndex, levelIndex }) => {
      const rect = layout.levelCards[pageIndex];
      if (rect) drawLevelCard(ctx, state, level, rect, levelIndex);
    });

    drawButton(ctx, layout.levelPrevPageButton, '上一页', page <= 0);
    drawButton(ctx, layout.levelNextPageButton, '下一页', page >= pageCount - 1);
  },

  handleTouch(state, layout, point, type) {
    if (type !== 'start') return true;

    const page = getCurrentPage(state, layout);
    const pageCount = getPageCount(layout);

    if (pointInRect(point, layout.levelBackButton)) {
      goHome(state);
      return true;
    }

    if (pointInRect(point, layout.levelPrevPageButton)) {
      setPage(state, layout, page - 1);
      return true;
    }

    if (pointInRect(point, layout.levelNextPageButton)) {
      setPage(state, layout, page + 1);
      return true;
    }

    const pageLevels = getPageLevels(state, layout);
    const pageIndex = layout.levelCards.findIndex((rect) => pointInRect(point, rect));
    const target = pageLevels[pageIndex];

    if (target) {
      requestStartLevel(state, target.level.id);
      return true;
    }

    if (page >= pageCount) setPage(state, layout, pageCount - 1);

    return true;
  },
};