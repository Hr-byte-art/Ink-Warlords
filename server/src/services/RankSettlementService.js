// 段位结算服务
const RankRecord = require('../models/RankRecord');
const User = require('../models/User');

class RankSettlementService {
  constructor() {
    // 段位配置
    this.rankConfig = [
      { rank: 1, name: '新兵', minScore: 0, maxScore: 199 },
      { rank: 2, name: '伍长', minScore: 200, maxScore: 399 },
      { rank: 3, name: '什长', minScore: 400, maxScore: 599 },
      { rank: 4, name: '百夫长', minScore: 600, maxScore: 799 },
      { rank: 5, name: '校尉', minScore: 800, maxScore: 999 },
      { rank: 6, name: '偏将军', minScore: 1000, maxScore: 1199 },
      { rank: 7, name: '裨将军', minScore: 1200, maxScore: 1399 },
      { rank: 8, name: '牙门将', minScore: 1400, maxScore: 1599 },
      { rank: 9, name: '杂号将军', minScore: 1600, maxScore: 1799 },
      { rank: 10, name: '征东将军', minScore: 1800, maxScore: 1999 },
      { rank: 11, name: '镇军将军', minScore: 2000, maxScore: 2199 },
      { rank: 12, name: '大将军', minScore: 2200, maxScore: 2399 },
      { rank: 13, name: '都督', minScore: 2400, maxScore: 9999 },
    ];

    // ELO 计算参数
    this.K_FACTOR = 32; // K因子
    this.INITIAL_SCORE = 1000; // 初始分数
    this.STAR_SCORE = 100; // 每颗星对应的分数
  }

  // 计算段位变化
  calculateRankChange(winnerScore, loserScore) {
    // ELO 期望值计算
    const expectedWinner = 1 / (1 + Math.pow(10, (loserScore - winnerScore) / 400));
    const expectedLoser = 1 - expectedWinner;

    // 实际结果
    const actualWinner = 1;
    const actualLoser = 0;

    // 分数变化
    const winnerChange = Math.round(this.K_FACTOR * (actualWinner - expectedWinner));
    const loserChange = Math.round(this.K_FACTOR * (actualLoser - expectedLoser));

    return {
      winner: {
        change: winnerChange,
        newScore: Math.max(0, winnerScore + winnerChange),
      },
      loser: {
        change: loserChange,
        newScore: Math.max(0, loserScore + loserChange),
      },
    };
  }

  // 根据分数获取段位信息
  getRankByScore(score) {
    for (let i = this.rankConfig.length - 1; i >= 0; i--) {
      const config = this.rankConfig[i];
      if (score >= config.minScore) {
        // 计算星数（每颗星100分）
        const stars = Math.min(5, Math.floor((score - config.minScore) / this.STAR_SCORE) + 1);
        
        return {
          rank: config.rank,
          name: config.name,
          stars: stars,
          currentScore: score,
          nextRankScore: i < this.rankConfig.length - 1 ? this.rankConfig[i + 1].minScore : null,
          progress: (score - config.minScore) / (config.maxScore - config.minScore),
        };
      }
    }

    return {
      rank: 1,
      name: '新兵',
      stars: 1,
      currentScore: score,
      nextRankScore: 200,
      progress: score / 200,
    };
  }

  // 检查是否应该升段
  checkPromotion(userId, currentScore, newScore) {
    const currentRank = this.getRankByScore(currentScore);
    const newRank = this.getRankByScore(newScore);

    if (newRank.rank > currentRank.rank) {
      return {
        promoted: true,
        fromRank: currentRank.name,
        toRank: newRank.name,
        fromStars: currentRank.stars,
        toStars: newRank.stars,
      };
    }

    return { promoted: false };
  }

  // 检查是否应该降段
  checkDemotion(userId, currentScore, newScore) {
    const currentRank = this.getRankByScore(currentScore);
    const newRank = this.getRankByScore(newScore);

    // 最低段位不降段
    if (currentRank.rank === 1) {
      return { demoted: false };
    }

    if (newRank.rank < currentRank.rank) {
      return {
        demoted: true,
        fromRank: currentRank.name,
        toRank: newRank.name,
        fromStars: currentRank.stars,
        toStars: newRank.stars,
      };
    }

    return { demoted: false };
  }

  // 赛季结算
  async seasonReset() {
    try {
      console.log('[Rank] 开始赛季结算...');

      // 获取所有玩家记录
      const allRecords = await RankRecord.findAll();

      let resetCount = 0;
      let maxRankPlayers = [];

      for (const record of allRecords) {
        const currentRank = this.getRankByScore(record.score);

        // 记录最高段位玩家
        if (currentRank.rank >= 10) {
          maxRankPlayers.push({
            userId: record.user_id,
            rank: currentRank.name,
            score: record.score,
          });
        }

        // 赛季重置规则：
        // - 段位10以上：重置到段位8
        // - 段位7-9：重置到段位6
        // - 段位4-6：重置到段位3
        // - 段位1-3：重置到段位1
        let newScore;
        if (currentRank.rank >= 10) {
          newScore = this.rankConfig[7].minScore; // 段位8起点
        } else if (currentRank.rank >= 7) {
          newScore = this.rankConfig[5].minScore; // 段位6起点
        } else if (currentRank.rank >= 4) {
          newScore = this.rankConfig[2].minScore; // 段位3起点
        } else {
          newScore = this.rankConfig[0].minScore; // 段位1起点
        }

        // 更新记录
        await RankRecord.update(
          {
            score: newScore,
            rank: this.getRankByScore(newScore).rank,
            stars: this.getRankByScore(newScore).stars,
            season_losses: 0,
            season_wins: 0,
          },
          { where: { user_id: record.user_id } }
        );

        resetCount++;
      }

      console.log(`[Rank] 赛季结算完成，重置 ${resetCount} 名玩家`);

      return {
        resetCount,
        maxRankPlayers: maxRankPlayers.slice(0, 10), // 返回前10名
      };
    } catch (err) {
      console.error('[Rank] 赛季结算失败:', err);
      throw err;
    }
  }

  // 获取排行榜
  async getLeaderboard(limit = 100, offset = 0) {
    try {
      const records = await RankRecord.findAll({
        order: [['score', 'DESC']],
        limit,
        offset,
        include: [{
          model: User,
          as: 'user',
          attributes: ['id', 'nickname', 'avatar_url'],
        }],
      });

      return records.map((record, index) => {
        const rankInfo = this.getRankByScore(record.score);
        return {
          rank: offset + index + 1,
          userId: record.user_id,
          nickname: record.user?.nickname || '未知玩家',
          avatarUrl: record.user?.avatar_url,
          score: record.score,
          rankLevel: rankInfo.rank,
          rankName: rankInfo.name,
          stars: rankInfo.stars,
          wins: record.wins,
          losses: record.losses,
          winRate: record.wins + record.losses > 0
            ? Math.round((record.wins / (record.wins + record.losses)) * 100)
            : 0,
        };
      });
    } catch (err) {
      console.error('[Rank] 获取排行榜失败:', err);
      throw err;
    }
  }

  // 获取玩家段位详情
  async getPlayerRankInfo(userId) {
    try {
      const record = await RankRecord.findOne({ where: { user_id: userId } });
      
      if (!record) {
        return {
          rank: 1,
          name: '新兵',
          stars: 1,
          score: this.INITIAL_SCORE,
          wins: 0,
          losses: 0,
          winRate: 0,
        };
      }

      const rankInfo = this.getRankByScore(record.score);

      return {
        rank: rankInfo.rank,
        name: rankInfo.name,
        stars: rankInfo.stars,
        score: record.score,
        wins: record.wins,
        losses: record.losses,
        winRate: record.wins + record.losses > 0
          ? Math.round((record.wins / (record.wins + record.losses)) * 100)
          : 0,
        nextRankScore: rankInfo.nextRankScore,
        progress: rankInfo.progress,
        seasonWins: record.season_wins || 0,
        seasonLosses: record.season_losses || 0,
      };
    } catch (err) {
      console.error('[Rank] 获取玩家段位信息失败:', err);
      throw err;
    }
  }

  // 获取段位配置
  getRankConfig() {
    return this.rankConfig;
  }
}

// 单例模式
let instance = null;

const getRankSettlementService = () => {
  if (!instance) {
    instance = new RankSettlementService();
  }
  return instance;
};

module.exports = { getRankSettlementService };
