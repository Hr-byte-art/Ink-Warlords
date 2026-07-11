const express = require('express');
const { Op } = require('sequelize');
const auth = require('../middleware/auth');
const LeaderboardEntry = require('../models/LeaderboardEntry');
const User = require('../models/User');

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page || '1', 10));
    const pageSize = Math.min(50, Math.max(1, parseInt(req.query.pageSize || '20', 10)));
    const offset = (page - 1) * pageSize;

    const { count, rows } = await LeaderboardEntry.findAndCountAll({
      include: [{ model: User, attributes: ['nickname'] }],
      order: [['best_wave', 'DESC'], ['updated_at', 'ASC']],
      limit: pageSize,
      offset,
    });

    const entries = rows.map((entry) => ({
      rank: offset + rows.indexOf(entry) + 1,
      nickname: entry.nickname || entry.User?.nickname || `玩家${entry.user_id}`,
      best_wave: entry.best_wave,
      updated_at: entry.updated_at,
    }));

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

router.post('/submit', auth, async (req, res) => {
  try {
    const { best_wave, nickname } = req.body;

    if (typeof best_wave !== 'number' || best_wave < 0 || best_wave > 10000) {
      return res.status(400).json({ error: '无效的波数值' });
    }

    const existing = await LeaderboardEntry.findOne({ where: { user_id: req.user.userId } });

    if (existing) {
      if (best_wave > existing.best_wave) {
        existing.best_wave = best_wave;
        if (nickname) existing.nickname = nickname;
        await existing.save();
      }
    } else {
      await LeaderboardEntry.create({
        user_id: req.user.userId,
        best_wave,
        nickname: nickname || null,
      });
    }

    res.json({ success: true });
  } catch (err) {
    console.error('提交成绩错误:', err.message);
    res.status(500).json({ error: '提交成绩失败' });
  }
});

module.exports = router;
