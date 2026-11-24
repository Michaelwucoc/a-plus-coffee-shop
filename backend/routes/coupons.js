const express = require('express');
const { Coupon, User } = require('../models');
const { authMiddleware } = require('../middlewares/auth');
const router = express.Router();

// 获取用户优惠券
router.get('/my', authMiddleware, async (req, res) => {
  try {
    const user = await User.findOne({ openid: req.user.openid }).populate('coupons');
    const coupons = user?.coupons || [];

    // 过滤未过期的优惠券
    const activeCoupons = coupons.filter(coupon => new Date(coupon.expireDate) > new Date());

    res.json({
      code: 0,
      data: activeCoupons
    });
  } catch (error) {
    res.status(500).json({
      code: 1,
      message: '获取优惠券失败'
    });
  }
});

// 领取优惠券
router.post('/:couponId/claim', authMiddleware, async (req, res) => {
  try {
    const coupon = await Coupon.findById(req.params.couponId);
    if (!coupon || !coupon.active) {
      return res.status(404).json({ code: 1, message: '优惠券不存在' });
    }

    const user = await User.findOne({ openid: req.user.openid });
    if (user.coupons.includes(req.params.couponId)) {
      return res.status(400).json({ code: 1, message: '已领取过此优惠券' });
    }

    user.coupons.push(req.params.couponId);
    await user.save();

    res.json({
      code: 0,
      message: '领取成功'
    });
  } catch (error) {
    res.status(500).json({
      code: 1,
      message: '领取失败'
    });
  }
});

module.exports = router;
