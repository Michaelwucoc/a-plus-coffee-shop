const axios = require('axios');
const crypto = require('crypto');

const YEPAY_API_URL = process.env.YEPAY_API_URL || 'https://api.yepay.com';
const MERCHANT_ID = process.env.MERCHANT_ID;
const MERCHANT_KEY = process.env.MERCHANT_KEY;

// 生成MD5签名
const generateSign = (data) => {
  const str = Object.keys(data)
    .sort()
    .map(key => `${key}=${data[key]}`)
    .join('&') + MERCHANT_KEY;

  return crypto.createHash('md5').update(str).digest('hex');
};

// 创建支付单
const createPayment = async (order) => {
  const paymentData = {
    p_id: MERCHANT_ID,
    p_order: order.orderNo,
    p_money: order.totalAmount.toFixed(2),
    p_desc: `APlus Café Order ${order.orderNo}`,
    p_client_ip: '127.0.0.1',
    p_return_url: process.env.RETURN_URL,
    p_notify_url: process.env.NOTIFY_URL
  };

  paymentData.p_sign = generateSign(paymentData);

  try {
    const response = await axios.post(
      `${YEPAY_API_URL}/payment/create`,
      paymentData
    );

    return {
      success: true,
      paymentUrl: response.data.paymentUrl,
      transactionId: response.data.transactionId
    };
  } catch (error) {
    console.error('易支付错误:', error);
    return {
      success: false,
      message: '创建支付失败'
    };
  }
};

// 验证支付结果
const verifyPayment = (data) => {
  const sign = data.p_sign;
  delete data.p_sign;

  const calculatedSign = generateSign(data);
  return sign === calculatedSign;
};

module.exports = {
  createPayment,
  verifyPayment,
  generateSign
};
