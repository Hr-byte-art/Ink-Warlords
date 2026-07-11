import { getDifficultyTier } from '../config/difficulty';

export const getBoardUnits = (state) => Object.values(state.units)
  .filter((unit) => unit.position.type === 'board');

export const getBenchItems = (state) => state.bench
  .map((itemId) => state.units[itemId] || state.tools[itemId])
  .filter(Boolean);

export const getEnemies = (state) => Object.values(state.enemies);

export const getWaveLabel = (state, waves) => {
  // 无尽模式：显示当前波次和难度
  if (state.endless && state.endless.isEndless) {
    const currentWave = state.waves.index + 1;
    const waveName = waves[state.waves.index] ? waves[state.waves.index].name : '';
    const difficulty = getDifficultyTier(state.waves.index);
    return `第${currentWave}波 ${waveName} [${difficulty.label}]`;
  }

  // 1v1模式：也显示难度等级
  if (state.ai && state.ai.enemyBase) {
    const currentWave = state.waves.index + 1;
    const waveName = waves[state.waves.index] ? waves[state.waves.index].name : '';
    const difficulty = getDifficultyTier(state.waves.index);
    return `第${currentWave}波 ${waveName} [${difficulty.label}]`;
  }

  if (state.waves.index >= waves.length) return '敌军已清';

  return `${state.waves.index + 1}/${waves.length} ${waves[state.waves.index].name}`;
};
