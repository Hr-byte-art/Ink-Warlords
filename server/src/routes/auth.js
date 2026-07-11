const express = require('express');
const jwt = require('jsonwebtoken');
const config = require('../config');
const User = require('../models/User');
const GameProgress = require('../models/GameProgress');
const { code2Session } = require('../services/wechat');

const router = express.Router();

router.post('/login', async (req, res) => {
  try {
    const { code } = req.body;
    if (!code) {
      return res.status(400).json({ error: '缺少code参数' });
    }

    const session = await code2Session(code);
    const { openid } = session;

    let user = await User.findOne({ where: { openid } });
    if (!user) {
      user = await User.create({ openid });
      await GameProgress.create({ user_id: user.id });
    }

    const token = jwt.sign(
      { userId: user.id, openid: user.openid },
      config.jwt.secret,
      { expiresIn: config.jwt.expiresIn },
    );

    res.json({
      token,
      user: {
        id: user.id,
        nickname: user.nickname,
      },
    });
  } catch (err) {
    console.error('登录错误:', err.message);
    res.status(500).json({ error: '登录失败' });
  }
});

router.post('/dev-login', async (req, res) => {
  if (config.nodeEnv !== 'development') {
    return res.status(403).json({ error: '开发模式登录仅在开发环境可用' });
  }

  try {
    const { nickname = '测试玩家' } = req.body;
    const devOpenid = 'dev_test_user_001';

    let user = await User.findOne({ where: { openid: devOpenid } });
    if (!user) {
      user = await User.create({
        openid: devOpenid,
        nickname: nickname,
      });
      await GameProgress.create({ user_id: user.id });
    }

    const token = jwt.sign(
      { userId: user.id, openid: user.openid },
      config.jwt.secret,
      { expiresIn: config.jwt.expiresIn },
    );

    res.json({
      token,
      user: {
        id: user.id,
        nickname: user.nickname,
      },
    });
  } catch (err) {
    console.error('开发模式登录错误:', err.message);
    res.status(500).json({ error: '开发模式登录失败' });
  }
});

module.exports = router;
