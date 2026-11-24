const express = require('express');
const { Order, Coupon } = require('../models');
const { authMiddleware } = require('../middlewares/auth');
const { createPayment } = require('../middlewares/payment');
const router = express.Router();

// 生成订单号
const generateOrderNo = () => {
  return 'OP' + Date.now() + Math.random().toString(36).substr(2, 5);
};

// 生成取餐码
const generatePickupCode = () => {
  return Math.random().toString(36).substr(2, 6).toUpperCase();
};

// 创建订单
router.post('/create', authMiddleware, async (req, res) => {
  try {
    const {
      items,
      coupon,
      deliveryType,
      recipientName,
      recipientPhone,
      remarks,
      amount
    } = req.body;

    const orderNo = generateOrderNo();
    const pickupCode = generatePickupCode();

    // 计算订单金额
    const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const discountAmount = coupon?.discount || 0;
    const deliveryFee = deliveryType === 'delivery' ? 5 : 0;
    const totalAmount = subtotal - discountAmount + deliveryFee;

    // 创建订单
    const order = new Order({
      orderNo,
      userId: req.user.openid,
      items,
      subtotal,
      discountAmount,
      couponId: coupon?._id,
      deliveryType,
      deliveryFee,
      totalAmount,
      status: 'pending',
      pickupCode,
      recipientName,
      recipientPhone,
      remarks
    });

    await order.save();

    // 创建支付单
    const paymentResult = await createPayment(order);

    if (!paymentResult.success) {
      return res.status(400).json({
        code: 1,
        message: '创建支付失败'
      });
    }

    // 保存支付交易ID
    order.paymentId = paymentResult.transactionId;
    await order.save();

    res.json({
      code: 0,
      data: {
        orderId: order._id,
        orderNo: order.orderNo,
        paymentUrl: paymentResult.paymentUrl
      }
    });
  } catch (error) {
    res.status(500).json({
      code: 1,
      message: '创建订单失败',
      error: error.message
    });
  }
});

// 确认支付
router.post('/confirm-payment', authMiddleware, async (req, res) => {
  try {
    const { orderId, success } = req.body;

    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ code: 1, message: '订单不存在' });
    }

    if (success) {
      order.status = 'paid';
      await order.save();

      res.json({
        code: 0,
        message: '支付成功'
      });
    } else {
      res.json({
        code: 1,
        message: '支付已取消'
      });
    }
  } catch (error) {
    res.status(500).json({
      code: 1,
      message: '确认支付失败'
    });
  }
});

// 获取订单详情
router.get('/:orderId', authMiddleware, async (req, res) => {
  try {
    const order = await Order.findById(req.params.orderId);
    if (!order) {
      return res.status(404).json({ code: 1, message: '订单不存在' });
    }

    res.json({
      code: 0,
      data: order
    });
  } catch (error) {
    res.status(500).json({
      code: 1,
      message: '获取失败'
    });
  }
});

// 获取用户所有订单
router.get('/', authMiddleware, async (req, res) => {
  try {
    const { status } = req.query;
    const query = { userId: req.user.openid };

    if (status) {
      query.status = status;
    }

    const orders = await Order.find(query).sort({ createdAt: -1 });

    res.json({
      code: 0,
      data: orders
    });
  } catch (error) {
    res.status(500).json({
      code: 1,
      message: '获取失败'
    });
  }
});

// 更新订单状态
router.put('/:orderId/status', authMiddleware, async (req, res) => {
  try {
    const { status } = req.body;
    const order = await Order.findById(req.params.orderId);

    if (!order) {
      return res.status(404).json({ code: 1, message: '订单不存在' });
    }

    order.status = status;
    order.updatedAt = new Date();
    await order.save();

    res.json({
      code: 0,
      data: order
    });
  } catch (error) {
    res.status(500).json({
      code: 1,
      message: '更新失败'
    });
  }
});

module.exports = router;
