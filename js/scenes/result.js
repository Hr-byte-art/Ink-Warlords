import { goHome, goLevelSelect, restartGame, startNextLevel } from '../core/commands';
import { pointInRect } from '../systems/board';
import { drawBoard } from '../ui/drawBoard';
import { drawEnemies } from '../ui/drawEnemies';
import { drawEffects } from '../ui/drawEffects';
import { drawHud } from '../ui/drawHud';
import { drawUnits } from '../ui/drawUnits';
import { getRankById } from '../config/rank';
import { drawRankBadge, drawStars, getRankTitle } from '../ui/drawBadge';

export const resultScene = {
  draw(ctx, state, layout) {
    drawBoard(ctx, state, layout);
    drawEnemies(ctx, state, layout);
    drawUnits(ctx, state, layout);
    drawEffects(ctx, state, layout);
    drawHud(ctx, state, layout);

    // 1v1模式段位结算展示
    if (state.rankResult && !state.endless) {
      const { starChange, scoreChange, playerRecord } = state.rankResult;
      const rank = getRankById(playerRecord.rank);
      const isWin = starChange > 0;

      const cardWidth = Math.min(280, layout.width - 40);
      const cardHeight = 120;
      const cardX = (layout.width - cardWidth) / 2;
      const cardY = layout.height / 2 - 140;

      ctx.fillStyle = 'rgba(36, 28, 22, 0.85)';
      ctx.fillRect(cardX, cardY, cardWidth, cardHeight);
      ctx.strokeStyle = isWin ? '#FFD700' : '#8a3029';
      ctx.lineWidth = 2;
      ctx.strokeRect(cardX + 1, cardY + 1, cardWidth - 2, cardHeight - 2);

      // Badge
      if (rank) {
        drawRankBadge(ctx, rank, cardX + 12, cardY + 12, 40);
      }

      // Rank name + result
      ctx.fillStyle = '#f3dfb6';
      ctx.font = 'bold 16px sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText(isWin ? '胜利！' : '失败', cardX + 60, cardY + 12);

      // Star change
      const starText = isWin ? `+${starChange}星` : `${starChange}星`;
      ctx.fillStyle = isWin ? '#FFD700' : '#f08a5a';
      ctx.font = 'bold 14px sans-serif';
      ctx.fillText(starText, cardX + 60, cardY + 34);

      // Score change
      const scoreText = scoreChange >= 0 ? `+${scoreChange}分` : `${scoreChange}分`;
      ctx.fillStyle = scoreChange >= 0 ? '#f2c45c' : '#f08a5a';
      ctx.font = '13px sans-serif';
      ctx.fillText(scoreText, cardX + 60, cardY + 54);

      // Current rank info
      if (rank) {
        ctx.fillStyle = '#c8b189';
        ctx.font = '12px sans-serif';
        ctx.fillText(`${rank.name} · ${playerRecord.score}分`, cardX + 12, cardY + 62);
      }

      // Stars display
      drawStars(ctx, playerRecord.stars, cardX + 12, cardY + 82, 14, 3);

      // Win streak
      if (playerRecord.winStreak > 1) {
        ctx.fillStyle = '#f2c45c';
        ctx.font = 'bold 12px sans-serif';
        ctx.textAlign = 'right';
        ctx.fillText(`${playerRecord.winStreak}连胜`, cardX + cardWidth - 12, cardY + 82);
      }
    }
  },

  handleTouch(state, layout, point, type) {
    if (type !== 'start') return true;

    // 无尽模式结束
    if (state.endless && state.endless.isEndless) {
      if (pointInRect(point, layout.resultNextButton) || pointInRect(point, layout.restartButton)) {
        restartGame(state);
        return true;
      }

      if (pointInRect(point, layout.resultLevelButton)) {
        goHome(state);
        return true;
      }

      return true;
    }

    if (state.scene === 'win') {
      if (pointInRect(point, layout.resultNextButton)) {
        if (!startNextLevel(state)) restartGame(state);
        return true;
      }

      if (pointInRect(point, layout.restartButton)) {
        restartGame(state);
        return true;
      }

      if (pointInRect(point, layout.resultLevelButton)) {
        goLevelSelect(state);
        return true;
      }

      return true;
    }

    if (state.scene === 'lose') {
      if (pointInRect(point, layout.resultNextButton) || pointInRect(point, layout.restartButton)) {
        restartGame(state);
        return true;
      }

      if (pointInRect(point, layout.resultLevelButton)) {
        goLevelSelect(state);
        return true;
      }
    }

    return true;
  },
};