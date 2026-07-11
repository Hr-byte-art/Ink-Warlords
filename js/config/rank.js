export const STARS_PER_RANK = 5;

export const RANKS = [
  { id: 1,  name: '新兵',   shortName: '新兵', minScore: 0,     maxScore: 599,    color: '#9EA0A4' },
  { id: 2,  name: '步卒',   shortName: '步卒', minScore: 600,   maxScore: 1199,   color: '#CD7F32' },
  { id: 3,  name: '伍长',   shortName: '伍长', minScore: 1200,  maxScore: 1799,   color: '#CD7F32' },
  { id: 4,  name: '什长',   shortName: '什长', minScore: 1800,  maxScore: 2399,   color: '#CD7F32' },
  { id: 5,  name: '屯长',   shortName: '屯长', minScore: 2400,  maxScore: 3099,   color: '#D98C3A' },
  { id: 6,  name: '军侯',   shortName: '军侯', minScore: 3100,  maxScore: 3899,   color: '#D98C3A' },
  { id: 7,  name: '校尉',   shortName: '校尉', minScore: 3900,  maxScore: 4799,   color: '#C0C0C0' },
  { id: 8,  name: '裨将军', shortName: '裨将', minScore: 4800,  maxScore: 5799,   color: '#C0C0C0' },
  { id: 9,  name: '偏将军', shortName: '偏将', minScore: 5800,  maxScore: 6899,   color: '#FFD700' },
  { id: 10, name: '车骑将军', shortName: '车骑', minScore: 6900,  maxScore: 8099,   color: '#FFD700' },
  { id: 11, name: '骠骑将军', shortName: '骠骑', minScore: 8100,  maxScore: 9399,   color: '#E5E4E2' },
  { id: 12, name: '大将军', shortName: '大将', minScore: 9400,  maxScore: 10799,  color: '#B9F2FF' },
  { id: 13, name: '都督',   shortName: '都督', minScore: 10800, maxScore: Infinity, color: '#FF6B35' },
];

export const ELO_K = 32;

export const ELO_MIN_CHANGE = 5;

export const RANK_BONUS_MULTIPLIER = 1.5;

export const WIN_STREAK_BONUSES = [
  { threshold: 2, stars: 1, scoreMultiplier: 1.1 },
  { threshold: 4, stars: 1, scoreMultiplier: 1.2 },
  { threshold: 6, stars: 2, scoreMultiplier: 1.3 },
];

export const SEASON_INHERIT = [
  { maxRank: 3,  dropRanks: 0, resetScore: false },
  { maxRank: 5,  dropRanks: 1, resetScore: true  },
  { maxRank: 7,  dropRanks: 2, resetScore: true  },
  { maxRank: 9,  dropRanks: 3, resetScore: true  },
  { maxRank: 11, dropRanks: 4, resetScore: true  },
  { maxRank: 13, dropRanks: 5, resetScore: true  },
];

export const PLACEMENT_MATCHES = 3;

export function getRankByScore(score) {
  for (let i = RANKS.length - 1; i >= 0; i--) {
    if (score >= RANKS[i].minScore) {
      return RANKS[i];
    }
  }
  return RANKS[0];
}

export function getRankById(id) {
  return RANKS.find(rank => rank.id === id) || null;
}