import { getNextLevelConfig } from '../config/levels';
import { syncProgressToServer } from '../api/progressApi';

const STORAGE_KEY = 'text_tower_progress_v1';
const VERSION = 1;

export const createDefaultProgress = (options = {}) => ({
  version: VERSION,
  coins: 0,
  unlockedLevels: ['level_1'],
  completedLevels: {},
  tutorialCompleted: [],
  endless: {
    bestWave: 0,
    lastMapId: null,
  },
  daily: {
    dateKey: '',
    selectedBuffId: null,
  },
  rank: {
    rank: 1,
    stars: 0,
    score: 0,
    wins: 0,
    losses: 0,
    winStreak: 0,
    demotionProtected: false,
    seasonId: 1,
    placementRemaining: 0,
  },
  settings: Object.assign({
    soundEnabled: true,
  }, options.settings || {}),
});

const isValidProgress = (progress) => (
  progress &&
  progress.version === VERSION &&
  Array.isArray(progress.unlockedLevels) &&
  progress.completedLevels &&
  typeof progress.completedLevels === 'object'
);

const normalizeProgress = (progress) => {
  const defaults = createDefaultProgress();

  if (!isValidProgress(progress)) return defaults;

  return Object.assign({}, defaults, progress, {
    unlockedLevels: progress.unlockedLevels.length ? progress.unlockedLevels : defaults.unlockedLevels,
    completedLevels: progress.completedLevels || defaults.completedLevels,
    tutorialCompleted: Array.isArray(progress.tutorialCompleted) ? progress.tutorialCompleted : defaults.tutorialCompleted,
    endless: Object.assign({}, defaults.endless, progress.endless || {}),
    daily: Object.assign({}, defaults.daily, progress.daily || {}),
    settings: Object.assign({}, defaults.settings, progress.settings || {}),
    rank: Object.assign({}, defaults.rank, progress.rank || {}),
  });
};

export const loadProgress = () => {
  try {
    const progress = wx.getStorageSync(STORAGE_KEY);

    return normalizeProgress(progress);
  } catch (error) {
    return createDefaultProgress();
  }
};

export const saveProgress = (progress) => {
  try {
    wx.setStorageSync(STORAGE_KEY, progress);
  } catch (error) {
    // 本地存储失败不应影响单局流程。
  }

  // 异步同步到服务端（fire-and-forget）
  syncProgressToServer(progress);

  return progress;
};

export const resetProgress = (options = {}) => saveProgress(createDefaultProgress(options));

export const completeTutorialStep = (progress, stepId) => {
  const completed = progress.tutorialCompleted || [];
  if (completed.includes(stepId)) return progress;

  return saveProgress(Object.assign({}, progress, {
    tutorialCompleted: completed.concat(stepId),
  }));
};

export const updateProgressSettings = (progress, patch) => saveProgress(Object.assign({}, progress, {
  settings: Object.assign({}, createDefaultProgress().settings, progress.settings || {}, patch),
}));

export const selectDailyBuff = (progress, dateKey, selectedBuffId) => saveProgress(Object.assign({}, progress, {
  daily: {
    dateKey,
    selectedBuffId,
  },
}));

export const getLevelStars = (levelConfig, adouHp) => {
  const hpRate = adouHp / (levelConfig.adouHp || 1);

  if (hpRate >= 0.7) return 3;
  if (hpRate >= 0.35) return 2;

  return 1;
};

const unlockNextLevel = (progress, levelId) => {
  const nextLevel = getNextLevelConfig(levelId);
  if (!nextLevel || progress.unlockedLevels.includes(nextLevel.id)) return progress;

  return Object.assign({}, progress, {
    unlockedLevels: progress.unlockedLevels.concat(nextLevel.id),
  });
};

export const completeLevel = (progress, levelConfig, adouHp) => {
  const previous = progress.completedLevels[levelConfig.id];
  const stars = getLevelStars(levelConfig, adouHp);
  const rewardCoins = levelConfig.rewards ? levelConfig.rewards.coins || 0 : 0;
  const shouldGrantReward = !previous;
  const nextRecord = {
    bestAdouHp: Math.max(previous ? previous.bestAdouHp : 0, adouHp),
    stars: Math.max(previous ? previous.stars : 0, stars),
    clearCount: (previous ? previous.clearCount : 0) + 1,
  };

  const completedLevels = Object.assign({}, progress.completedLevels);
  completedLevels[levelConfig.id] = nextRecord;

  const completedProgress = Object.assign({}, progress, {
    coins: progress.coins + (shouldGrantReward ? rewardCoins : 0),
    completedLevels,
  });

  return saveProgress(unlockNextLevel(completedProgress, levelConfig.id));
};

export const updateEndlessBestWave = (progress, wave) => {
  const currentBest = (progress.endless && progress.endless.bestWave) || 0;
  if (wave <= currentBest) return progress;

  return saveProgress(Object.assign({}, progress, {
    endless: {
      bestWave: wave,
      lastMapId: progress.endless.lastMapId,
    },
  }));
};

export const updateRankRecord = (progress, rankRecord) => {
  return saveProgress(Object.assign({}, progress, {
    rank: Object.assign({}, progress.rank || {}, rankRecord),
  }));
};

export const updateEndlessLastMap = (progress, mapId) => {
  return saveProgress(Object.assign({}, progress, {
    endless: {
      bestWave: (progress.endless && progress.endless.bestWave) || 0,
      lastMapId: mapId,
    },
  }));
};