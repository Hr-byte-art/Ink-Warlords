import { apiGet, apiPost, isLogin } from './client';

export const syncProgressToServer = (progress) => {
  if (!isLogin()) return;
  apiPost('/api/progress', {
    coins: progress.coins || 0,
    unlocked_levels: progress.unlockedLevels || ['level_1'],
    completed_levels: progress.completedLevels || {},
    endless_best_wave: (progress.endless && progress.endless.bestWave) || 0,
    endless_last_map_id: (progress.endless && progress.endless.lastMapId) || null,
    settings: progress.settings || { soundEnabled: true },
    rank: (progress.rank) || null,
  }).catch(() => {
    // 同步失败不影响本地流程
  });
};

export const fetchProgressFromServer = () => {
  if (!isLogin()) return Promise.resolve(null);
  return apiGet('/api/progress').catch(() => null);
};
