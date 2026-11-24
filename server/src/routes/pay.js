const express = require('express');
const config = require('../config');
const orders = require('../services/orders');
const epay = require('../services/epay');

const r = express.Router();

/** 易支付异步通知：校验签名、商户号、金额后标记已支付，必须返回纯文本 success */
async function handleNotify(req, res) {
  const p = { ...req.query, ...(req.body || {}) };
  const valid = config.epay.configured && epay.verify(p) && String(p.pid) === String(config.epay.pid);
  epay.log(p.out_trade_no || '', 'notify', valid, p);
  if (!valid) return res.status(400).type('text').send('fail');
  if (p.trade_status !== 'TRADE_SUCCESS') return res.type('text').send('success');
  const result = orders.markPaid(String(p.out_trade_no), {
    tradeNo: String(p.trade_no || ''),
    payType: String(p.type || ''),
    money: Math.round(Number(p.money) * 100),
  });
  if (!result.ok) {
    epay.log(p.out_trade_no, 'notify', false, `markPaid failed: ${result.reason}`);
    return res.type('text').send(result.reason === 'not_found' ? 'success' : 'fail');
  }
  res.type('text').send('success');
}

r.get('/notify', handleNotify);
r.post('/notify', express.urlencoded({ extended: false }), handleNotify);

/** 浏览器支付完成后跳转页 */
r.get('/return', (req, res) => {
  const o = req.query.no ? orders.getByNo(String(req.query.no)) : null;
  const paid = o && !['pending', 'cancelled'].includes(o.status);
  res.type('html').send(`<!doctype html><html lang="zh-CN"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>支付结果</title>
<style>body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#f5ecdc;
font-family:-apple-system,"PingFang SC",sans-serif;color:#2b1d14;text-align:center}
.c{padding:40px 28px}.i{font-size:56px}.t{font-size:22px;font-weight:600;margin:16px 0 8px}.d{color:#8a7666;font-size:15px;line-height:1.6}</style>
</head><body><div class="c"><div class="i">${paid ? '☕' : '⏳'}</div>
<div class="t">${paid ? '支付成功' : '支付处理中'}</div>
<div class="d">${paid ? `取餐号 <b>${o.pickup_no}</b><br>` : ''}请返回「阿普拉斯咖啡」小程序查看订单</div></div></body></html>`);
});

module.exports = r;
