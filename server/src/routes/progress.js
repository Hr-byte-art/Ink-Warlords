const express = require('express');
const auth = require('../middleware/auth');
const GameProgress = require('../models/GameProgress');

const router = express.Router();

router.get('/', auth, async (req, res) => {
  try {
    const progress = await GameProgress.findOne({ where: { user_id: req.user.userId } });
    if (!progress) {
      return res.json({
        coins: 0,
        unlocked_levels: ['level_1'],
        completed_levels: {},
        endless_best_wave: 0,
        endless_last_map_id: null,
        settings: { soundEnabled: true },
        rank: { rank: 1, stars: 0, score: 0, wins: 0, losses: 0, win_streak: 0, demotion_protected: false, season_id: 1, placement_remaining: 0 },
      });
    }

    res.json({
      coins: progress.coins,
      unlocked_levels: progress.unlocked_levels,
      completed_levels: progress.completed_levels,
      endless_best_wave: progress.endless_best_wave,
      endless_last_map_id: progress.endless_last_map_id,
      settings: progress.settings,
      rank: progress.rank || { rank: 1, stars: 0, score: 0, wins: 0, losses: 0, win_streak: 0, demotion_protected: false, season_id: 1, placement_remaining: 0 },
    });
  } catch (err) {
    console.error('获取进度错误:', err.message);
    res.status(500).json({ error: '获取进度失败' });
  }
});

router.post('/', auth, async (req, res) => {
  try {
    const {
      coins,
      unlocked_levels,
      completed_levels,
      endless_best_wave,
      endless_last_map_id,
      settings,
      rank,
    } = req.body;

    if (typeof coins !== 'number' || coins < 0) {
      return res.status(400).json({ error: '无效的coins值' });
    }

    const [progress, created] = await GameProgress.findOrCreate({
      where: { user_id: req.user.userId },
      defaults: {
        user_id: req.user.userId,
        coins: coins || 0,
        unlocked_levels: unlocked_levels || ['level_1'],
        completed_levels: completed_levels || {},
        endless_best_wave: endless_best_wave || 0,
        endless_last_map_id: endless_last_map_id || null,
        settings: settings || { soundEnabled: true },
        rank: rank || undefined,
      },
    });

    if (!created) {
      progress.coins = coins;
      progress.unlocked_levels = unlocked_levels || progress.unlocked_levels;
      progress.completed_levels = completed_levels || progress.completed_levels;
      progress.endless_best_wave = endless_best_wave ?? progress.endless_best_wave;
      progress.endless_last_map_id = endless_last_map_id ?? progress.endless_last_map_id;
      progress.settings = settings || progress.settings;
      progress.rank = rank || progress.rank;
      await progress.save();
    }

    res.json({ success: true });
  } catch (err) {
    console.error('保存进度错误:', err.message);
    res.status(500).json({ error: '保存进度失败' });
  }
});

module.exports = router;
