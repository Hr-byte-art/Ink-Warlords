import { adouConfig } from '../config/enemies';
import { initialItems } from '../config/items';
import { defaultLevel } from '../config/levels';
import { endlessConfig } from '../config/endless';
import { getSelectedDailyBuff } from './daily';
import { createDefaultProgress } from './progress';
import { createDefaultRankRecord, getOpponentAiRank } from '../systems/rank';

const cloneLevelConfig = (levelConfig) => Object.assign({}, levelConfig, {
  board: Object.assign({}, levelConfig.board, {
    pathCells: levelConfig.board.pathCells.slice(),
    initialUnlocked: levelConfig.board.initialUnlocked.slice(),
  }),
  waves: levelConfig.waves,
  rewards: Object.assign({}, levelConfig.rewards || {}),
});

const mergeItemCounts = (baseItems, patchItems = {}) => {
  const result = Object.assign({}, baseItems);
  const items = patchItems || {};

  Object.keys(items).forEach((itemId) => {
    result[itemId] = (result[itemId] || 0) + items[itemId];
  });

  return result;
};

const getBuffEffects = (progress) => {
  const buff = getSelectedDailyBuff(progress);
  return buff ? buff.effects || {} : {};
};

export const createInitialGameState = (levelConfig = defaultLevel, options = {}) => {
  const level = cloneLevelConfig(levelConfig);
  const board = level.board;
  const adouHp = level.adouHp || adouConfig.hp;
  const scene = options.scene || 'home';
  const progress = options.progress || createDefaultProgress();
  const buffEffects = getBuffEffects(progress);
  const startingShovels = (buffEffects.startingTools && buffEffects.startingTools.shovel) || 0;
  const startingBench = [];
  const startingTools = {};

  for (let index = 0; index < startingShovels; index += 1) {
    const id = `tool_${index + 1}`;
    startingBench.push(id);
    startingTools[id] = {
      id,
      kind: 'shovel',
      type: '铲',
      position: { type: 'bench' },
    };
  }
  const unlockedLevels = options.unlockedLevels || progress.unlockedLevels;

  return {
    scene,
    phase: 'playing',
    currentLevelId: level.id,
    pendingLevelId: options.pendingLevelId || level.id,
    progress,
    settings: Object.assign({}, progress.settings || {}),
    unlockedLevels: unlockedLevels.slice(),
    time: 0,
    frame: 0,
    nextId: 1 + startingBench.length,
    level,
    dailyBuffEffects: buffEffects,
    baozi: level.initialBaozi + (buffEffects.initialBaoziBonus || 0),
    adou: {
      hp: adouHp,
      maxHp: adouHp,
    },
    board: {
      rows: board.rows,
      cols: board.cols,
      pathCells: board.pathCells.slice(),
      unlocked: board.initialUnlocked.slice(),
      cells: {},
    },
    enemyBoard: {
      rows: board.rows,
      cols: board.cols,
      pathCells: board.pathCells.slice(),
      unlocked: board.initialUnlocked.slice(),
      cells: {},
    },
    ai: {
      baozi: level.initialBaozi + (buffEffects.initialBaoziBonus || 0),
      maxBaozi: 999,
      recruitCount: 0,
      bench: [],
      units: {},
      enemies: {},
      board: {
        rows: board.rows,
        cols: board.cols,
        pathCells: board.pathCells.slice(),
        unlocked: board.initialUnlocked.slice(),
        cells: {},
      },
      enemyBase: {
        hp: adouHp * 1.5,
        maxHp: adouHp * 1.5,
      },
      effects: [],
      timer: 0,
      playerSpawnTimer: 0,
      rankLevel: 1,
      rankScore: 0,
      rankStars: 0,
    },
    bench: startingBench,
    units: {},
    tools: startingTools,
    enemies: {},
    effects: [],
    recruitCount: 0,
    waves: {
      index: 0,
      spawnIndex: 0,
      cooldown: 800,
      restMs: 0,
      extraSpawns: 0,
    },
    rank: createDefaultRankRecord(),
    endless: options.isEndless ? {
      isEndless: true,
      currentWave: 0,
      bestWave: 0,
    } : null,
    economy: {},
    items: mergeItemCounts(initialItems, buffEffects.items),
    drag: null,
    tutorial: {
      active: null,
    },
    ui: {
      toast: '征兵后拖到棋盘，两个相同文字可合成',
      toastMs: 2600,
      levelPage: 0,
      hoverCellKey: null,
      selectedUnitId: null,
      placementHint: null,
      recentMerge: null,
      actionText: null,
    },
  };
};

export const createId = (state, prefix) => {
  const id = `${prefix}_${state.nextId}`;
  state.nextId += 1;

  return id;
};