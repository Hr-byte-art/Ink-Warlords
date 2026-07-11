const express = require('express');
const auth = require('../middleware/auth');
const RankRecord = require('../models/RankRecord');
const MatchHistory = require('../models/MatchHistory');
const User = require('../models/User');

const router = express.Router();

// —— Constants ——
const STARS_PER_RANK = 5;
const RANKS = [
  { id: 1, name: '新兵', shortName: '新兵', minScore: 0, maxScore: 599 },
  { id: 2, name: '步卒', shortName: '步卒', minScore: 600, maxScore: 1199 },
  { id: 3, name: '伍长', shortName: '伍长', minScore: 1200, maxScore: 1799 },
  { id: 4, name: '什长', shortName: '什长', minScore: 1800, maxScore: 2399 },
  { id: 5, name: '屯长', shortName: '屯长', minScore: 2400, maxScore: 3099 },
  { id: 6, name: '军侯', shortName: '军侯', minScore: 3100, maxScore: 3899 },
  { id: 7, name: '校尉', shortName: '校尉', minScore: 3900, maxScore: 4799 },
  { id: 8, name: '裨将军', shortName: '裨将', minScore: 4800, maxScore: 5799 },
  { id: 9, name: '偏将军', shortName: '偏将', minScore: 5800, maxScore: 6899 },
  { id: 10, name: '车骑将军', shortName: '车骑', minScore: 6900, maxScore: 8099 },
  { id: 11, name: '骠骑将军', shortName: '骠骑', minScore: 8100, maxScore: 9399 },
  { id: 12, name: '大将军', shortName: '大将', minScore: 9400, maxScore: 10799 },
  { id: 13, name: '都督', shortName: '都督', minScore: 10800, maxScore: Infinity },
];
const ELO_K = 32;
const ELO_MIN_CHANGE = 5;
const RANK_BONUS_MULTIPLIER = 1.5;
const WIN_STREAK_BONUSES = [
  { threshold: 2, stars: 1, scoreMultiplier: 1.1 },
  { threshold: 4, stars: 1, scoreMultiplier: 1.2 },
  { threshold: 6, stars: 2, scoreMultiplier: 1.3 },
];

const RANK_COLORS = {
  1: '#9EA0A4',
  2: '#CD7F32',
  3: '#CD7F32',
  4: '#CD7F32',
  5: '#D98C3A',
  6: '#D98C3A',
  7: '#C0C0C0',
  8: '#C0C0C0',
  9: '#FFD700',
  10: '#FFD700',
  11: '#E5E4E2',
  12: '#B9F2FF',
  13: '#FF6B35',
};

// —— Helpers ——
function getRankByScore(score) {
  for (let i = RANKS.length - 1; i >= 0; i--) {
    if (score >= RANKS[i].minScore) return RANKS[i];
  }
  return RANKS[0];
}

function getRankById(id) {
  return RANKS.find(r => r.id === id) || null;
}

function getWinStreakBonus(winStreak) {
  let best = null;
  for (const bonus of WIN_STREAK_BONUSES) {
    if (winStreak >= bonus.threshold) {
      best = bonus;
    }
  }
  return best;
}

function buildRankInfo(rankId) {
  const rank = getRankById(rankId);
  return {
    id: rank.id,
    name: rank.name,
    shortName: rank.shortName,
    color: RANK_COLORS[rankId] || '#9EA0A4',
  };
}

// —— GET /api/rank/my ——
router.get('/my', auth, async (req, res) => {
  try {
    const userId = req.user.userId;

    let record = await RankRecord.findOne({ where: { user_id: userId } });
    if (!record) {
      record = await RankRecord.create({ user_id: userId });
    }

    const rankInfo = buildRankInfo(record.rank);

    res.json({
      rank: record.rank,
      stars: record.stars,
      score: record.score,
      wins: record.wins,
      losses: record.losses,
      winStreak: record.win_streak,
      demotionProtected: record.demotion_protected,
      seasonId: record.season_id,
      rankInfo,
    });
  } catch (err) {
    console.error('获取段位信息错误:', err.message);
    res.status(500).json({ error: '获取段位信息失败' });
  }
});

// —— POST /api/rank/submit ——
router.post('/submit', auth, async (req, res) => {
  try {
    const userId = req.user.userId;
    const { result, opponentRank: opponentRankId, opponentScore } = req.body;

    if (!result || !['win', 'lose'].includes(result)) {
      return res.status(400).json({ error: '无效的比赛结果，必须为 win 或 lose' });
    }
    if (typeof opponentRankId !== 'number' || opponentRankId < 1 || opponentRankId > 13) {
      return res.status(400).json({ error: '无效的对手段位' });
    }
    if (typeof opponentScore !== 'number' || opponentScore < 0) {
      return res.status(400).json({ error: '无效的对手分数' });
    }

    // 1. Find or create player's RankRecord
    let record = await RankRecord.findOne({ where: { user_id: userId } });
    if (!record) {
      record = await RankRecord.create({ user_id: userId });
    }

    const playerScore = record.score;
    const playerRank = record.rank;
    const currentStars = record.stars;
    const currentWinStreak = record.win_streak;
    let demotionProtected = record.demotion_protected;

    // 2. Calculate ELO change
    const E = 1 / (1 + Math.pow(10, (opponentScore - playerScore) / 400));
    let baseChange = result === 'win'
      ? ELO_K * (1 - E)
      : ELO_K * (0 - E);

    // Round to integer, clamp to ELO_MIN_CHANGE minimum absolute
    baseChange = Math.round(baseChange);
    if (Math.abs(baseChange) < ELO_MIN_CHANGE) {
      baseChange = (baseChange >= 0 ? 1 : -1) * ELO_MIN_CHANGE;
    }

    // Cross-rank bonus: player beats higher rank, or loses to lower rank
    const isCrossRank = (result === 'win' && opponentRankId > playerRank)
      || (result === 'lose' && opponentRankId < playerRank);
    if (isCrossRank) {
      baseChange = Math.round(baseChange * RANK_BONUS_MULTIPLIER);
    }

    let scoreChange = baseChange;

    // 3. Calculate star change
    let starChange = result === 'win' ? 1 : -1;

    // 4. Apply win streak bonus to score and stars
    if (result === 'win') {
      const streakBonus = getWinStreakBonus(currentWinStreak);
      if (streakBonus) {
        starChange += streakBonus.stars;
        scoreChange = Math.round(scoreChange * streakBonus.scoreMultiplier);
      }
    }

    let newRank = playerRank;
    let newStars = currentStars;

    // 5. Handle demotion protection
    if (result === 'lose') {
      if (currentStars === 0 && !demotionProtected) {
        // Don't actually deduct stars, activate protection
        newStars = 0;
        demotionProtected = true;
      } else if (currentStars === 0 && demotionProtected) {
        // Demote
        newRank = Math.max(1, playerRank - 1);
        newStars = 4;
        demotionProtected = false;
      } else {
        // Normal star deduction
        newStars = currentStars + starChange; // starChange is -1
      }
    } else {
      // Win: apply star change
      newStars = currentStars + starChange;
    }

    // 6. Handle promotion
    if (newStars >= STARS_PER_RANK) {
      if (newRank < 13) {
        newRank++;
        newStars -= STARS_PER_RANK;
      } else {
        // Rank 13 max stars
        newStars = STARS_PER_RANK;
      }
      demotionProtected = false;
    }

    // 7. Update wins/losses/winStreak
    let newWins = record.wins;
    let newLosses = record.losses;
    let newWinStreak = currentWinStreak;

    if (result === 'win') {
      newWins++;
      newWinStreak++;
    } else {
      newLosses++;
      newWinStreak = 0;
    }

    // 8. Calculate new score and ensure within rank bounds
    let newScore = playerScore + scoreChange;
    const rankInfo = getRankById(newRank);
    if (newScore < rankInfo.minScore) {
      newScore = rankInfo.minScore;
    }
    if (rankInfo.maxScore !== Infinity && newScore > rankInfo.maxScore) {
      newScore = rankInfo.maxScore;
    }

    // 9. Save RankRecord
    record.rank = newRank;
    record.stars = newStars;
    record.score = newScore;
    record.wins = newWins;
    record.losses = newLosses;
    record.win_streak = newWinStreak;
    record.demotion_protected = demotionProtected;
    await record.save();

    // 10. Create MatchHistory entry
    await MatchHistory.create({
      user_id: userId,
      opponent_rank: opponentRankId,
      opponent_score: opponentScore,
      result,
      star_change: starChange,
      score_change: scoreChange,
    });

    // 11. Return
    res.json({
      starChange,
      scoreChange,
      rank: newRank,
      stars: newStars,
      score: newScore,
      rankInfo: buildRankInfo(newRank),
      winStreak: newWinStreak,
    });
  } catch (err) {
    console.error('提交比赛结果错误:', err.message);
    res.status(500).json({ error: '提交比赛结果失败' });
  }
});

// —— GET /api/rank/leaderboard ——
router.get('/leaderboard', async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page || '1', 10));
    const pageSize = Math.min(50, Math.max(1, parseInt(req.query.pageSize || '20', 10)));
    const offset = (page - 1) * pageSize;

    const { count, rows } = await RankRecord.findAndCountAll({
      include: [{ model: User, attributes: ['nickname'] }],
      order: [
        ['score', 'DESC'],
        ['wins', 'DESC'],
        ['updated_at', 'ASC'],
      ],
      limit: pageSize,
      offset,
    });

    const entries = rows.map((entry, index) => {
      const rankInfo = getRankById(entry.rank);
      return {
        rank: offset + index + 1,
        nickname: entry.User?.nickname || `玩家${entry.user_id}`,
        rankLevel: entry.rank,
        rankName: rankInfo ? rankInfo.name : '未知',
        rankShortName: rankInfo ? rankInfo.shortName : '未知',
        score: entry.score,
        wins: entry.wins,
        losses: entry.losses,
      };
    });

    res.json({
      entries,
      total: count,
      page,
      pageSize,
      totalPages: Math.ceil(count / pageSize),
    });
  } catch (err) {
    console.error('获取排行榜错误:', err.message);
    res.status(500).json({ error: '获取排行榜失败' });
  }
});

// —— GET /api/rank/history ——
router.get('/history', auth, async (req, res) => {
  try {
    const userId = req.user.userId;
    const page = Math.max(1, parseInt(req.query.page || '1', 10));
    const pageSize = Math.min(50, Math.max(1, parseInt(req.query.pageSize || '10', 10)));
    const offset = (page - 1) * pageSize;

    const { count, rows } = await MatchHistory.findAndCountAll({
      where: { user_id: userId },
      order: [['created_at', 'DESC']],
      limit: pageSize,
      offset,
    });

    const entries = rows.map((entry) => ({
      id: entry.id,
      opponentRank: entry.opponent_rank,
      opponentScore: entry.opponent_score,
      result: entry.result,
      starChange: entry.star_change,
      scoreChange: entry.score_change,
      createdAt: entry.created_at,
    }));

    res.json({
      entries,
      total: count,
      page,
      pageSize,
      totalPages: Math.ceil(count / pageSize),
    });
  } catch (err) {
    console.error('获取比赛历史错误:', err.message);
    res.status(500).json({ error: '获取比赛历史失败' });
  }
});

module.exports = router;