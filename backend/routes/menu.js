const express = require('express');
const { MenuItem } = require('../models');
const router = express.Router();

// 获取菜单项目
router.get('/items', async (req, res) => {
  try {
    const items = await MenuItem.find();
    res.json({
      code: 0,
      data: items
    });
  } catch (error) {
    res.status(500).json({
      code: 1,
      message: '获取菜单失败',
      error: error.message
    });
  }
});

// 按分类获取
router.get('/category/:categoryId', async (req, res) => {
  try {
    const items = await MenuItem.find({ categoryId: req.params.categoryId });
    res.json({
      code: 0,
      data: items
    });
  } catch (error) {
    res.status(500).json({
      code: 1,
      message: '获取失败'
    });
  }
});

module.exports = router;
