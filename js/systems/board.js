import { cellKey, parseCellKey } from '../config/board';
import { canMerge } from '../config/units';

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

export const createLayout = (viewport, boardSize = { rows: 5, cols: 8 }, isSingleBoard = false) => {
  const safeWidth = viewport.width;
  const safeHeight = viewport.height;
  const isCompact = safeHeight < 680;
  const margin = isCompact ? 12 : 16;
  const topInset = isCompact ? 10 : 14;
  const buttonHeight = isCompact ? 40 : 44;
  const hudHeight = Math.max(isCompact ? 74 : 86, Math.floor(safeHeight * (isCompact ? 0.13 : 0.15)));
  const bottomReserve = buttonHeight + (isCompact ? 54 : 64);
  
  // 根据地图尺寸计算合适的格子大小
  const maxBoardRows = boardSize.rows + (isCompact ? 0 : 1);
  const maxBoardCols = boardSize.cols;
  
  // 单棋盘模式：利用双棋盘的空间，计算更大的格子
  const availableHeight = safeHeight - topInset - hudHeight - bottomReserve - 18 - 40;
  const rowFactor = isSingleBoard ? maxBoardRows : (maxBoardRows * 2 + 1); // 双棋盘需要两倍空间
  const maxCellByHeight = Math.floor(availableHeight / (rowFactor + 1));
  const maxCellByWidth = Math.floor((safeWidth - margin * 2) / maxBoardCols);
  const cellSize = Math.floor(Math.max(28, Math.min(maxCellByWidth, maxCellByHeight)));
  
  const boardWidth = cellSize * boardSize.cols;
  const boardHeight = cellSize * boardSize.rows;
  const boardX = Math.floor((safeWidth - boardWidth) / 2);
  const dividerHeight = Math.floor(cellSize * 0.45);
  
  // 单棋盘模式（无尽模式）：直接从HUD下方开始
  // 双棋盘模式：先显示敌人棋盘，再显示玩家棋盘
  const boardY = isSingleBoard
    ? Math.floor(topInset + hudHeight + (isCompact ? 6 : 10))
    : Math.floor(topInset + hudHeight + boardHeight + dividerHeight + (isCompact ? 6 : 10));
  const enemyBoardY = isSingleBoard ? boardY : Math.floor(topInset + hudHeight + (isCompact ? 6 : 10));
  
  const adouY = boardY + boardHeight + 10;
  const benchY = adouY + 36 + Math.floor(cellSize * (isCompact ? 0.2 : 0.28));

  return {
    isCompact,
    motionScale: isCompact ? 0.55 : 1,
    fontScale: isCompact ? 0.9 : 1,
    width: safeWidth,
    height: safeHeight,
    hud: {
      x: margin,
      y: topInset,
      width: safeWidth - margin * 2,
      height: hudHeight,
    },
    board: {
      x: boardX,
      y: boardY,
      rows: boardSize.rows,
      cols: boardSize.cols,
      cellSize,
      width: boardWidth,
      height: boardHeight,
    },
    enemyBoard: {
      x: boardX,
      y: enemyBoardY,
      rows: boardSize.rows,
      cols: boardSize.cols,
      cellSize,
      width: boardWidth,
      height: boardHeight,
    },
    adou: {
      x: boardX,
      y: adouY,
      width: boardWidth,
      height: 32,
    },
    bench: {
      x: margin,
      y: benchY,
      width: safeWidth - margin * 2,
      height: cellSize + (isCompact ? 12 : 18),
      itemSize: Math.floor(cellSize * (isCompact ? 0.78 : 0.82)),
      gap: isCompact ? 6 : 8,
    },
    recruitButton: (() => {
      const btnX = Math.floor((safeWidth - Math.min(172, safeWidth * 0.46)) / 2);
      const btnY = clamp(safeHeight - buttonHeight - (isCompact ? 10 : 18), benchY + cellSize + (isCompact ? 14 : 22), safeHeight - buttonHeight - 8);
      const btnWidth = Math.min(172, safeWidth * 0.46);
      return {
        x: btnX,
        y: btnY,
        width: btnWidth,
        height: buttonHeight,
        hitSlop: 8,
      };
    })(),
    itemButtons: (() => {
      const recruitBtn = {
        x: Math.floor((safeWidth - Math.min(172, safeWidth * 0.46)) / 2),
        y: clamp(safeHeight - buttonHeight - (isCompact ? 10 : 18), benchY + cellSize + (isCompact ? 14 : 22), safeHeight - buttonHeight - 8),
        width: Math.min(172, safeWidth * 0.46),
        height: buttonHeight,
      };
      
      return [0, 1].map((index) => {
        const btnWidth = Math.min(80, recruitBtn.width * 0.5);
        const btnHeight = recruitBtn.height;
        const gap = 8;
        const centerX = recruitBtn.x + recruitBtn.width / 2;
        const totalWidth = btnWidth * 2 + recruitBtn.width + gap * 2;
        const startX = centerX - totalWidth / 2;
        return {
          x: index === 0 ? startX : centerX + recruitBtn.width / 2 + gap,
          y: recruitBtn.y,
          width: btnWidth,
          height: btnHeight,
          hitSlop: 8,
        };
      });
    })(),
    fragmentSlots: (() => {
      const adouHeight = 32;
      const fragmentCount = 10;
      const gap = 4;
      const availableHeight = benchY - (adouY + adouHeight) - 10;
      const maxSlotByHeight = Math.max(24, availableHeight - 8);
      const maxSlotByWidth = Math.floor((safeWidth - margin * 2 - (fragmentCount - 1) * gap) / fragmentCount);
      const slotSize = Math.min(maxSlotByHeight, maxSlotByWidth, 36);
      const totalWidth = fragmentCount * slotSize + (fragmentCount - 1) * gap;
      const startX = Math.floor((safeWidth - totalWidth) / 2);
      const slotY = Math.floor(adouY + adouHeight + (availableHeight - slotSize) / 2);
      return Array.from({ length: fragmentCount }, (_, i) => ({
        x: startX + i * (slotSize + gap),
        y: slotY,
        width: slotSize,
        height: slotSize,
        hitSlop: 4,
      }));
    })(),
    restartButton: {
      x: safeWidth / 2 - 72,
      y: safeHeight / 2 + 124,
      width: 144,
      height: 42,
      hitSlop: 8,
    },
    homeStartButton: {
      x: safeWidth / 2 - 90,
      y: Math.floor(safeHeight * (isCompact ? 0.46 : 0.48)),
      width: 180,
      height: isCompact ? 44 : 48,
      hitSlop: 8,
    },
    homeEndlessButton: {
      x: safeWidth / 2 - 90,
      y: Math.floor(safeHeight * (isCompact ? 0.46 : 0.48)) + (isCompact ? 56 : 62),
      width: 180,
      height: isCompact ? 44 : 48,
      hitSlop: 8,
    },
    homeLeaderboardButton: {
      x: safeWidth / 2 - 90,
      y: Math.floor(safeHeight * (isCompact ? 0.46 : 0.48)) + (isCompact ? 112 : 124),
      width: 180,
      height: isCompact ? 44 : 48,
      hitSlop: 8,
    },
    homeLevelButton: {
      x: safeWidth / 2 - 90,
      y: Math.floor(safeHeight * (isCompact ? 0.46 : 0.48)) + (isCompact ? 168 : 186),
      width: 180,
      height: 44,
      hitSlop: 8,
    },
    homeSettingsButton: {
      x: safeWidth / 2 - 90,
      y: Math.floor(safeHeight * (isCompact ? 0.46 : 0.48)) + (isCompact ? 220 : 242),
      width: 180,
      height: 42,
      hitSlop: 8,
    },
    homePvPButton: {
      x: safeWidth / 2 - 90,
      y: Math.floor(safeHeight * (isCompact ? 0.46 : 0.48)) + (isCompact ? 276 : 304),
      width: 180,
      height: isCompact ? 44 : 48,
      hitSlop: 8,
    },
    homeFriendButton: {
      x: safeWidth / 2 - 90,
      y: Math.floor(safeHeight * (isCompact ? 0.46 : 0.48)) + (isCompact ? 332 : 366),
      width: 180,
      height: isCompact ? 44 : 48,
      hitSlop: 8,
    },
    cancelButton: {
      x: safeWidth / 2 - 90,
      y: safeHeight * 0.85,
      width: 180,
      height: 44,
      hitSlop: 8,
    },
    createRoomButton: {
      x: safeWidth / 2 - 90,
      y: Math.floor(safeHeight * 0.55),
      width: 180,
      height: 48,
      hitSlop: 8,
    },
    codeInput: {
      x: safeWidth / 2 - 120,
      y: Math.floor(safeHeight * 0.4),
      width: 240,
      height: 50,
    },
    joinRoomButton: {
      x: safeWidth / 2 - 90,
      y: Math.floor(safeHeight * 0.88),
      width: 180,
      height: 44,
      hitSlop: 8,
    },
    switchModeButton: {
      x: safeWidth / 2 - 90,
      y: Math.floor(safeHeight * 0.78),
      width: 180,
      height: 38,
      hitSlop: 8,
    },
    backButton: {
      x: 18,
      y: 18,
      width: 86,
      height: 38,
      hitSlop: 8,
    },
    readyButton: {
      x: safeWidth / 2 - 90,
      y: Math.floor(safeHeight * 0.65),
      width: 180,
      height: 44,
      hitSlop: 8,
    },
    leaveRoomButton: {
      x: safeWidth / 2 - 90,
      y: Math.floor(safeHeight * 0.85),
      width: 180,
      height: 44,
      hitSlop: 8,
    },
    leaderboardBackButton: {
      x: safeWidth / 2 - 90,
      y: safeHeight - 70,
      width: 180,
      height: 44,
      hitSlop: 8,
    },
    levelBackButton: {
      x: 18,
      y: 18,
      width: 86,
      height: 38,
      hitSlop: 8,
    },
    settingsBackButton: {
      x: 18,
      y: 18,
      width: 86,
      height: 38,
      hitSlop: 8,
    },
    settingsSoundButton: {
      x: Math.floor((safeWidth - Math.min(260, safeWidth * 0.72)) / 2),
      y: Math.floor(safeHeight * 0.34),
      width: Math.min(260, safeWidth * 0.72),
      height: 44,
      hitSlop: 8,
    },
    settingsClearButton: {
      x: Math.floor((safeWidth - Math.min(260, safeWidth * 0.72)) / 2),
      y: Math.floor(safeHeight * 0.34) + 58,
      width: Math.min(260, safeWidth * 0.72),
      height: 44,
      hitSlop: 8,
    },
    dailyBackButton: {
      x: 18,
      y: 18,
      width: 86,
      height: 38,
      hitSlop: 8,
    },
    dailyBuffCards: [0, 1, 2].map((index) => ({
      x: margin + 12,
      y: Math.floor(safeHeight * (isCompact ? 0.25 : 0.27)) + index * (isCompact ? 92 : 104),
      width: safeWidth - (margin + 12) * 2,
      height: isCompact ? 78 : 88,
      hitSlop: 8,
    })),
    levelPageSize: 4,
    levelPrevPageButton: {
      x: safeWidth / 2 - 142,
      y: safeHeight - (isCompact ? 58 : 66),
      width: 112,
      height: 38,
      hitSlop: 8,
    },
    levelNextPageButton: {
      x: safeWidth / 2 + 30,
      y: safeHeight - (isCompact ? 58 : 66),
      width: 112,
      height: 38,
      hitSlop: 8,
    },
    levelCards: [0, 1, 2, 3].map((index) => ({
      x: margin + 12,
      y: Math.floor(safeHeight * (isCompact ? 0.18 : 0.2)) + index * (isCompact ? 74 : 84),
      width: safeWidth - (margin + 12) * 2,
      height: isCompact ? 64 : 70,
    })),
    resultNextButton: {
      x: safeWidth / 2 - 72,
      y: safeHeight / 2 + 72,
      width: 144,
      height: 42,
      hitSlop: 8,
    },
    resultLevelButton: {
      x: safeWidth / 2 - 72,
      y: safeHeight / 2 + 176,
      width: 144,
      height: 42,
      hitSlop: 8,
    },
    pauseButton: {
      x: margin + 6,
      y: topInset + hudHeight - 36,
      width: 40,
      height: 32,
      hitSlop: 6,
    },
    pauseMenuOverlay: {
      x: 0,
      y: 0,
      width: safeWidth,
      height: safeHeight,
    },
    pauseMenuCard: {
      x: Math.floor((safeWidth - 220) / 2),
      y: Math.floor((safeHeight - 180) / 2),
      width: 220,
      height: 180,
    },
    pauseResumeButton: {
      x: Math.floor((safeWidth - 160) / 2),
      y: Math.floor(safeHeight / 2) + 10,
      width: 160,
      height: 44,
      hitSlop: 8,
    },
    pauseExitButton: {
      x: Math.floor((safeWidth - 160) / 2),
      y: Math.floor(safeHeight / 2) + 66,
      width: 160,
      height: 44,
      hitSlop: 8,
    },
  };
};

export const getCellRect = (layout, row, col) => ({
  x: layout.board.x + col * layout.board.cellSize,
  y: layout.board.y + row * layout.board.cellSize,
  width: layout.board.cellSize,
  height: layout.board.cellSize,
});

export const getCellCenter = (layout, row, col) => {
  const rect = getCellRect(layout, row, col);

  return {
    x: rect.x + rect.width / 2,
    y: rect.y + rect.height / 2,
  };
};

export const pointInRect = (point, rect) => {
  const hitSlop = rect.hitSlop || 0;

  return (
    point.x >= rect.x - hitSlop &&
    point.x <= rect.x + rect.width + hitSlop &&
    point.y >= rect.y - hitSlop &&
    point.y <= rect.y + rect.height + hitSlop
  );
};

export const hitBoardCell = (layout, point) => {
  if (!pointInRect(point, layout.board)) return null;

  const col = Math.floor((point.x - layout.board.x) / layout.board.cellSize);
  const row = Math.floor((point.y - layout.board.y) / layout.board.cellSize);

  if (row < 0 || row >= layout.board.rows || col < 0 || col >= layout.board.cols) {
    return null;
  }

  return cellKey(row, col);
};

export const getBenchItemRect = (layout, index) => {
  const size = layout.bench.itemSize;

  return {
    x: layout.bench.x + index * (size + layout.bench.gap),
    y: layout.bench.y + 9,
    width: size,
    height: size,
  };
};

export const hitBenchIndex = (layout, point, count) => {
  for (let index = 0; index < count; index += 1) {
    if (pointInRect(point, getBenchItemRect(layout, index))) {
      return index;
    }
  }

  return -1;
};

export const getPathPoints = (layout, pathCells) => pathCells.map((key) => {
  const { row, col } = parseCellKey(key);

  return getCellCenter(layout, row, col);
});

const getSegmentLength = (from, to) => {
  const dx = to.x - from.x;
  const dy = to.y - from.y;

  return Math.sqrt(dx * dx + dy * dy);
};

export const getPathLength = (layout, pathCells) => {
  const points = getPathPoints(layout, pathCells);
  let length = 0;

  for (let index = 1; index < points.length; index += 1) {
    length += getSegmentLength(points[index - 1], points[index]);
  }

  return length;
};

export const getPointOnPath = (layout, pathCells, distanceOnPath) => {
  const points = getPathPoints(layout, pathCells);
  let distanceLeft = Math.max(0, distanceOnPath);

  if (points.length === 0) return { x: 0, y: 0 };
  if (points.length === 1) return points[0];

  for (let index = 1; index < points.length; index += 1) {
    const from = points[index - 1];
    const to = points[index];
    const segmentLength = getSegmentLength(from, to);

    if (distanceLeft <= segmentLength) {
      const ratio = segmentLength === 0 ? 0 : distanceLeft / segmentLength;

      return {
        x: from.x + (to.x - from.x) * ratio,
        y: from.y + (to.y - from.y) * ratio,
      };
    }

    distanceLeft -= segmentLength;
  }

  return points[points.length - 1];
};

export const getEnemyPoint = (layout, enemy, pathCells) => getPointOnPath(layout, pathCells, enemy.distance);

export const isPathCell = (state, key) => state.board.pathCells.includes(key);

export const isUnlockedCell = (state, key) => state.board.unlocked.includes(key);

export const getCellUnitId = (state, key) => {
  const cell = state.board.cells[key];

  return cell ? cell.unitId : null;
};

export const getBoardDropHint = (state, itemId, targetCellKey) => {
  if (!itemId || !targetCellKey) return 'invalid';

  const item = state.units[itemId] || state.tools[itemId];
  if (!item) return 'invalid';

  if (isPathCell(state, targetCellKey)) return 'blocked';

  const targetUnitId = getCellUnitId(state, targetCellKey);
  const targetUnit = targetUnitId ? state.units[targetUnitId] : null;

  if (item.kind === 'shovel') {
    if (isUnlockedCell(state, targetCellKey)) return 'blocked';

    return 'unlock';
  }

  if (!isUnlockedCell(state, targetCellKey)) return 'invalid';

  if (!targetUnitId) return 'valid';

  if (targetUnit && targetUnit.id !== item.id && targetUnit.type === item.type && canMerge(item.type)) {
    return 'merge';
  }

  return 'blocked';
};