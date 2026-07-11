import { apiGet, apiPost, isLogin } from './client';

export const fetchLeaderboard = (page = 1, pageSize = 20) => {
  if (!isLogin()) return Promise.resolve({ entries: [], total: 0, page: 1, totalPages: 0 });
  return apiGet(`/api/leaderboard?page=${page}&pageSize=${pageSize}`).catch(() => ({
    entries: [],
    total: 0,
    page: 1,
    totalPages: 0,
  }));
};

export const submitLeaderboardScore = (bestWave) => {
  if (!isLogin()) return;
  apiPost('/api/leaderboard/submit', { best_wave: bestWave }).catch(() => {
    // 提交失败不影响本地流程
  });
};
