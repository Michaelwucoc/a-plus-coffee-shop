const express = require('express');
const { generateToken } = require('../middlewares/auth');
const { User } = require('../models');

const router = express.Router();

// 微信登录
router.post('/login', async (req, res) => {
  try {
    const { code } = req.body;

    // 通过 code 获取 openid
    // 实际项目中需要调用微信 API
    const openid = code; // 简化处理，实际需要真实的微信API调用

    // 查找或创建用户
    let user = await User.findOne({ openid });
    if (!user) {
      user = new User({
        openid,
        nickname: `用户${Math.random().toString(36).substr(2, 9)}`
      });
      await user.save();
    }

    const token = generateToken(openid);

    res.json({
      code: 0,
      data: {
        token,
        openid,
        user
      }
    });
  } catch (error) {
    res.status(500).json({
      code: 1,
      message: '登录失败',
      error: error.message
    });
  }
});

module.exports = router;
