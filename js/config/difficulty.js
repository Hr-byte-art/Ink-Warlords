// 统一难度配置 - 适用于无尽模式和1v1模式

// 数值上限配置
export const caps = {
  enemyHpMultiplier: {
    scout: 5,
    runner: 5,
    raider: 6,
    shield: 8,
    brute: 9,
    elite: 7,
    boss: 12,
    warlord: 15,
  },
  maxBaozi: 999,
  maxRecruitCost: 50,
  maxUnitTier: 2,
  maxEnemiesPerWave: 25,
  maxAdouHp: 50,
};

// 难度递增配置
export const difficultyScaling = {
  endless: {
    hpGrowthPerWave: 0.15,
    countGrowthEveryWaves: 2,
    baseEnemyCount: 5,
    delayReductionPerWave: 10,
    minSpawnDelay: 400,
    baseSpawnDelay: 800,
  },
  vs1: {
    hpGrowthPerWave: 0.10,
    countGrowthEveryWaves: 3,
    baseEnemyCount: 4,
    delayReductionPerWave: 8,
    minSpawnDelay: 500,
    baseSpawnDelay: 900,
  },
};

export const calculateHpMultiplier = (waveIndex, enemyType, mode = 'endless') => {
  const scaling = difficultyScaling[mode];
  const baseMultiplier = 1 + waveIndex * scaling.hpGrowthPerWave;
  const maxMultiplier = caps.enemyHpMultiplier[enemyType] || 8;
  return Math.min(baseMultiplier, maxMultiplier);
};

export const calculateEnemyCount = (waveIndex, mode = 'endless') => {
  const scaling = difficultyScaling[mode];
  const increase = Math.floor(waveIndex / scaling.countGrowthEveryWaves);
  return Math.min(scaling.baseEnemyCount + increase, caps.maxEnemiesPerWave);
};

export const calculateSpawnDelay = (waveIndex, mode = 'endless') => {
  const scaling = difficultyScaling[mode];
  const delay = scaling.baseSpawnDelay - waveIndex * scaling.delayReductionPerWave;
  return Math.max(scaling.minSpawnDelay, delay);
};

export const calculateRecruitCost = (recruitCount) => {
  const baseCost = 10;
  const increment = 2;
  return Math.min(baseCost + recruitCount * increment, caps.maxRecruitCost);
};

export const getDifficultyTier = (waveIndex) => {
  if (waveIndex < 5) return { level: 1, label: '简单', color: '#4a9a4a' };
  if (waveIndex < 10) return { level: 2, label: '普通', color: '#9a9a4a' };
  if (waveIndex < 20) return { level: 3, label: '困难', color: '#9a6a2a' };
  if (waveIndex < 30) return { level: 4, label: '专家', color: '#9a4a2a' };
  return { level: 5, label: '地狱', color: '#9a2a2a' };
};
