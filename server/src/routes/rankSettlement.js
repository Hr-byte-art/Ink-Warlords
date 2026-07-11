// 段位结算路由
const express = require('express');
const router = express.Router();
const { getRankSettlementService } = require('../services/RankSettlementService');
const authMiddleware = require('../middleware/auth');

// 获取排行榜
router.get('/leaderboard', authMiddleware, async (req, res) => {
  try {
    const { limit = 100, offset = 0 } = req.query;
    const rankService = getRankSettlementService();
    
    const leaderboard = await rankService.getLeaderboard(
      parseInt(limit),
      parseInt(offset)
    );
    
    res.json({
      code: 200,
      data: leaderboard,
    });
  } catch (err) {
    console.error('[Rank API] 获取排行榜失败:', err);
    res.status(500).json({
      code: 500,
      message: '获取排行榜失败',
    });
  }
});

// 获取玩家段位信息
router.get('/player-info', authMiddleware, async (req, res) => {
  try {
    const userId = req.userId;
    const rankService = getRankSettlementService();
    
    const rankInfo = await rankService.getPlayerRankInfo(userId);
    
    res.json({
      code: 200,
      data: rankInfo,
    });
  } catch (err) {
    console.error('[Rank API] 获取玩家段位信息失败:', err);
    res.status(500).json({
      code: 500,
      message: '获取段位信息失败',
    });
  }
});

// 获取段位配置
router.get('/config', authMiddleware, async (req, res) => {
  try {
    const rankService = getRankSettlementService();
    const config = rankService.getRankConfig();
    
    res.json({
      code: 200,
      data: config,
    });
  } catch (err) {
    console.error('[Rank API] 获取段位配置失败:', err);
    res.status(500).json({
      code: 500,
      message: '获取段位配置失败',
    });
  }
});

// 赛季结算（仅管理员可调用）
router.post('/season-reset', authMiddleware, async (req, res) => {
  try {
    // TODO: 添加管理员权限验证
    const rankService = getRankSettlementService();
    const result = await rankService.seasonReset();
    
    res.json({
      code: 200,
      message: '赛季结算成功',
      data: result,
    });
  } catch (err) {
    console.error('[Rank API] 赛季结算失败:', err);
    res.status(500).json({
      code: 500,
      message: '赛季结算失败',
    });
  }
});

module.exports = router;
