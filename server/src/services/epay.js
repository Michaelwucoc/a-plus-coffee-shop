/**
 * 易支付（彩虹易支付及兼容平台）V1 接口
 *  - 页面跳转支付  {api}/submit.php       GET/POST
 *  - API 接口支付  {api}/mapi.php         POST   → { code:1, trade_no, payurl | qrcode | urlscheme }
 *  - 订单查询      {api}/api.php?act=order&pid=&key=&out_trade_no=
 *  - 退款          {api}/api.php?act=refund  POST pid,key,out_trade_no,money
 *  - 异步通知      GET notify_url?pid&trade_no&out_trade_no&type&name&money&trade_status&sign&sign_type
 * 签名：参数按 key ASCII 升序，剔除 sign、sign_type 与空值，拼接 a=b&c=d 后直接追加商户 KEY，取 MD5 小写。
 */
const crypto = require('crypto');
const config = require('../config');
const { db } = require('../db');
const { fenToYuan } = require('../util');

const { epay } = config;

function sign(params, key = epay.key) {
  const str = Object.keys(params)
    .filter((k) => k !== 'sign' && k !== 'sign_type' && params[k] !== '' && params[k] != null)
    .sort()
    .map((k) => `${k}=${params[k]}`)
    .join('&');
  return crypto.createHash('md5').update(str + key, 'utf8').digest('hex');
}

function verify(params) {
  if (!params || !params.sign) return false;
  const expected = sign(params);
  const a = Buffer.from(expected);
  const b = Buffer.from(String(params.sign).toLowerCase());
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

function log(orderNo, kind, ok, payload) {
  try {
    db.prepare('INSERT INTO pay_logs(order_no, kind, ok, payload) VALUES (?,?,?,?)')
      .run(orderNo, kind, ok ? 1 : 0, typeof payload === 'string' ? payload : JSON.stringify(payload));
  } catch { /* ignore */ }
}

function baseParams(order, type) {
  return {
    pid: epay.pid,
    type,
    out_trade_no: order.order_no,
    notify_url: `${config.publicUrl}/api/pay/notify`,
    return_url: `${config.publicUrl}/api/pay/return?no=${order.order_no}`,
    name: `阿普拉斯咖啡 ${order.order_no.slice(-6)}`,
    money: fenToYuan(order.total),
  };
}

/** 页面跳转收银台链接 */
function submitUrl(order, type) {
  const p = baseParams(order, type);
  p.sign = sign(p);
  p.sign_type = 'MD5';
  return `${epay.api}/submit.php?${new URLSearchParams(p).toString()}`;
}

async function postForm(url, params, timeoutMs = 10000) {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams(params).toString(),
    signal: AbortSignal.timeout(timeoutMs),
  });
  const text = await res.text();
  try { return JSON.parse(text); } catch { return { code: -1, msg: text.slice(0, 200) }; }
}

/**
 * 创建支付。返回 { payUrl, qrContent, tradeNo }
 * qrContent 为用于生成二维码的内容：mapi 返回的原生付款码优先，否则用收银台链接。
 */
async function createPayment(order, type, clientIp = '127.0.0.1') {
  const fallback = submitUrl(order, type);
  if (!epay.useMapi) return { payUrl: fallback, qrContent: fallback, tradeNo: '' };

  const p = { ...baseParams(order, type), clientip: clientIp, device: 'mobile' };
  p.sign = sign(p);
  p.sign_type = 'MD5';
  try {
    const data = await postForm(`${epay.api}/mapi.php`, p);
    log(order.order_no, 'create', data.code === 1, data);
    if (data.code === 1) {
      const payUrl = data.payurl || fallback;
      return { payUrl, qrContent: data.qrcode || data.payurl || fallback, tradeNo: data.trade_no || '' };
    }
  } catch (e) {
    log(order.order_no, 'create', false, String(e));
  }
  return { payUrl: fallback, qrContent: fallback, tradeNo: '' };
}

/** 主动查单，已支付返回 { paid:true, tradeNo, money(分), type } */
async function queryOrder(orderNo) {
  const qs = new URLSearchParams({ act: 'order', pid: epay.pid, key: epay.key, out_trade_no: orderNo });
  try {
    const res = await fetch(`${epay.api}/api.php?${qs}`, { signal: AbortSignal.timeout(8000) });
    const data = await res.json();
    const paid = data.code === 1 && String(data.status) === '1';
    if (paid) log(orderNo, 'query', true, data);
    return {
      paid,
      tradeNo: data.trade_no || '',
      money: Math.round(Number(data.money) * 100),
      type: data.type || '',
    };
  } catch (e) {
    return { paid: false, error: String(e) };
  }
}

async function refund(order) {
  const data = await postForm(`${epay.api}/api.php?act=refund`, {
    pid: epay.pid,
    key: epay.key,
    out_trade_no: order.order_no,
    trade_no: order.trade_no || '',
    money: fenToYuan(order.total),
  });
  log(order.order_no, 'refund', data.code === 1, data);
  return { ok: data.code === 1, msg: data.msg || '' };
}

const TYPE_NAMES = { alipay: '支付宝', wxpay: '微信支付', qqpay: 'QQ钱包' };

module.exports = { sign, verify, log, submitUrl, createPayment, queryOrder, refund, TYPE_NAMES };
