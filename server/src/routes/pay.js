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
  res.type('html').send(`<!doctype html><html lang="zh-CN"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>返回小程序</title>
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#f7faf6;font:16px/1.6 system-ui,sans-serif;color:#172820}
main{padding:28px;max-width:32rem}p{color:#4e6056}h1{font-size:26px}</style>
</head><body><main><p>Aplus Café</p><h1>返回小程序查看订单</h1>
<p>请在订单页确认支付结果和取餐号。如已扣款，请先查看支付状态。</p></main></body></html>`);
});

module.exports = r;
