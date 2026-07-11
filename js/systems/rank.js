import {
  STARS_PER_RANK,
  RANKS,
  ELO_K,
  ELO_MIN_CHANGE,
  RANK_BONUS_MULTIPLIER,
  WIN_STREAK_BONUSES,
  SEASON_INHERIT,
  PLACEMENT_MATCHES,
  getRankByScore,
  getRankById,
} from '../config/rank';

export function createDefaultRankRecord() {
  return {
    rank: 1,
    stars: 0,
    score: 0,
    wins: 0,
    losses: 0,
    winStreak: 0,
    demotionProtected: false,
    seasonId: 1,
    placementRemaining: 0,
  };
}

export function calculateEloChange(playerScore, opponentScore, isWin, playerRank, opponentRank) {
  const E = 1 / (1 + Math.pow(10, (opponentScore - playerScore) / 400));
  const baseChange = isWin ? ELO_K * (1 - E) : ELO_K * (0 - E);
  let change = Math.round(baseChange);

  if (Math.abs(change) < ELO_MIN_CHANGE) {
    change = change >= 0 ? ELO_MIN_CHANGE : -ELO_MIN_CHANGE;
  }

  const isUpset =
    (isWin && playerRank > opponentRank) ||
    (!isWin && playerRank < opponentRank);

  if (isUpset) {
    change = Math.round(change * RANK_BONUS_MULTIPLIER);
  }

  return change;
}

export function getWinStreakBonus(winStreak) {
  for (let i = WIN_STREAK_BONUSES.length - 1; i >= 0; i--) {
    if (WIN_STREAK_BONUSES[i].threshold <= winStreak) {
      return WIN_STREAK_BONUSES[i];
    }
  }
  return null;
}

export function calculateStarChange(currentStars, isWin, winStreak) {
  if (!isWin) {
    return -1;
  }

  let starChange = 1;
  const bonus = getWinStreakBonus(winStreak);
  if (bonus) {
    starChange += bonus.stars;
  }

  return starChange;
}

export function applyRankChange(record, starChange, scoreChange) {
  const isWin = starChange > 0;

  if (isWin) {
    record.wins++;
    record.winStreak++;
  } else {
    record.losses++;
    record.winStreak = 0;
  }

  if (starChange > 0) {
    record.stars += starChange;

    let promoted = false;
    while (record.stars >= STARS_PER_RANK) {
      if (record.rank < RANKS.length) {
        record.rank++;
        record.stars -= STARS_PER_RANK;
        promoted = true;
      } else {
        record.stars = STARS_PER_RANK;
        break;
      }
    }

    if (promoted) {
      record.demotionProtected = false;
    }
  } else if (starChange < 0) {
    if (record.stars === 0 && !record.demotionProtected) {
      record.demotionProtected = true;
    } else if (record.stars === 0 && record.demotionProtected) {
      if (record.rank > 1) {
        record.rank--;
        record.stars = STARS_PER_RANK - 1;
      }
    } else {
      record.stars += starChange;
    }
  }

  record.score += scoreChange;
  record.score = Math.round(record.score);

  const currentRank = getRankById(record.rank);
  if (currentRank) {
    if (record.score < currentRank.minScore) {
      record.score = currentRank.minScore;
    }
    if (record.score > currentRank.maxScore) {
      record.score = currentRank.maxScore;
    }
  }

  return record;
}

export function getRankInfo(score) {
  const rank = getRankByScore(score);
  let stars;

  if (rank.id === RANKS.length) {
    const range = rank.maxScore - rank.minScore;
    stars = range === Infinity
      ? 0
      : Math.floor((score - rank.minScore) / (range / STARS_PER_RANK));
  } else {
    const range = rank.maxScore - rank.minScore;
    stars = Math.floor((score - rank.minScore) / (range / STARS_PER_RANK));
  }

  stars = Math.max(0, Math.min(STARS_PER_RANK, stars));

  return { rank, stars, score };
}

export function getSeasonInheritRank(currentRank) {
  for (let i = 0; i < SEASON_INHERIT.length; i++) {
    if (currentRank <= SEASON_INHERIT[i].maxRank) {
      return Math.max(1, currentRank - SEASON_INHERIT[i].dropRanks);
    }
  }
  return Math.max(1, currentRank - SEASON_INHERIT[SEASON_INHERIT.length - 1].dropRanks);
}

export function getOpponentAiRank(playerRecord) {
  const randomOffset = Math.floor(Math.random() * 5) - 2;
  let opponentRank = playerRecord.rank + randomOffset;
  opponentRank = Math.max(1, Math.min(RANKS.length, opponentRank));

  const opponentRankData = getRankById(opponentRank);
  const randomScore = opponentRankData.minScore + Math.floor(Math.random() * 401);

  return { rank: opponentRank, score: randomScore };
}

export function processMatchResult(playerRecord, isWin, opponentRank, opponentScore) {
  const eloChange = calculateEloChange(
    playerRecord.score,
    opponentScore,
    isWin,
    playerRecord.rank,
    opponentRank
  );

  const starChange = calculateStarChange(
    playerRecord.stars,
    isWin,
    playerRecord.winStreak
  );

  let finalScoreChange = eloChange;
  if (isWin) {
    const bonus = getWinStreakBonus(playerRecord.winStreak);
    if (bonus) {
      finalScoreChange = Math.round(eloChange * bonus.scoreMultiplier);
    }
  }

  applyRankChange(playerRecord, starChange, finalScoreChange);

  return { starChange, scoreChange: finalScoreChange, playerRecord };
}