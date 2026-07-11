import { apiGet, apiPost, isLogin } from './client';

const DEFAULT_RANK = {
  rank: 1,
  stars: 0,
  score: 0,
  wins: 0,
  losses: 0,
  winStreak: 0,
  demotionProtected: false,
  seasonId: 1,
  placementRemaining: 0,
  rankInfo: {
    id: 1,
    name: '新兵',
    shortName: '新兵',
    color: '#9EA0A4',
  },
};

const EMPTY_PAGED = { entries: [], total: 0, page: 1, totalPages: 0 };

export const fetchMyRank = () => {
  if (!isLogin()) return Promise.resolve(DEFAULT_RANK);
  return apiGet('/api/rank/my').catch(() => DEFAULT_RANK);
};

export const submitMatchResult = (result, opponentRank, opponentScore) => {
  if (!isLogin()) return null;
  return apiPost('/api/rank/submit', { result, opponentRank, opponentScore }).catch(() => null);
};

export const fetchRankLeaderboard = (page = 1, pageSize = 20) => {
  if (!isLogin()) return Promise.resolve(EMPTY_PAGED);
  return apiGet(`/api/rank/leaderboard?page=${page}&pageSize=${pageSize}`).catch(() => EMPTY_PAGED);
};

export const fetchMatchHistory = (page = 1, pageSize = 20) => {
  if (!isLogin()) return Promise.resolve(EMPTY_PAGED);
  return apiGet(`/api/rank/history?page=${page}&pageSize=${pageSize}`).catch(() => EMPTY_PAGED);
};