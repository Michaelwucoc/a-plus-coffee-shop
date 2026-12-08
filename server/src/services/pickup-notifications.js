const { db, settings } = require('../db');
const { wx } = require('../config');
const { fail } = require('../util');
const { getAccessToken, invalidateAccessToken } = require('./wechat-token');

const SOURCES = new Set(['pickupNo', 'orderNo', 'readyAt', 'shopName', 'notice']);

function configuration() {
  const templateId = (process.env.WX_PICKUP_TEMPLATE_ID || '').trim();
  if (wx.devMode || !/^[\w-]{1,128}$/.test(templateId)) return null;
  let fields;
  try { fields = JSON.parse(process.env.WX_PICKUP_FIELDS || 'null'); } catch { return null; }
  if (!fields || typeof fields !== 'object' || Array.isArray(fields)) return null;
  const entries = Object.entries(fields);
  if (!entries.length || entries.some(([key, source]) => !/^[a-z][a-z_]*\d+$/.test(key) || !SOURCES.has(source))) return null;
  const stage = process.env.WX_PICKUP_MINIPROGRAM_STATE || 'formal';
  return ['developer', 'trial', 'formal'].includes(stage) ? { templateId, entries, stage } : null;
}

function isPayableRecipient(order, openid) {
  return Boolean(order.paid_at && order.pickup_no && order.pay_type !== 'mock' && openid && !/^(dev_|guest_)/.test(openid));
}
function hasRefund(orderId) {
  return Boolean(db.prepare('SELECT 1 FROM refund_attempts WHERE order_id = ?').get(orderId));
}
function eligible(order, openid) {
  return ['paid', 'making'].includes(order.status) && isPayableRecipient(order, openid) && !hasRefund(order.id);
}

function describe(order, user) {
  if (order.user_id !== user.id) fail('订单不存在', 404);
  const record = db.prepare('SELECT state FROM pickup_notifications WHERE order_id = ?').get(order.id);
  if (record && !(record.state === 'bound' && !['paid', 'making'].includes(order.status))) return record;
  if (!eligible(order, user.openid)) return { state: 'unavailable' };
  const config = configuration();
  return config ? { state: 'available', templateId: config.templateId } : { state: 'unavailable' };
}

const bind = db.transaction((orderId, userId, body) => {
  const order = db.prepare(`SELECT o.*, u.openid FROM orders o JOIN users u ON u.id = o.user_id
    WHERE o.id = ? AND o.user_id = ?`).get(orderId, userId);
  if (!order) fail('订单不存在', 404);
  const config = configuration();
  if (!config) fail('门店暂未启用取餐提醒', 503);
  if (!eligible(order, order.openid)) fail('当前订单不能订阅取餐提醒', 409);
  if (body?.templateId !== config.templateId || body?.decision !== 'accept') fail('缺少当前模板的订阅同意');
  db.prepare(`INSERT INTO pickup_notifications (order_id, user_id, openid, appid, template_id)
    VALUES (?, ?, ?, ?, ?) ON CONFLICT(order_id) DO NOTHING`).run(orderId, userId, order.openid, wx.appid, config.templateId);
  return { state: 'bound' };
}).immediate;

function currentOrder(orderId) {
  return db.prepare(`SELECT o.*, u.openid FROM orders o JOIN users u ON u.id = o.user_id
    WHERE o.id = ? AND o.status = 'ready' AND NOT EXISTS (SELECT 1 FROM refund_attempts r WHERE r.order_id = o.id)`).get(orderId);
}
function finish(orderId, state, code) {
  db.prepare(`UPDATE pickup_notifications SET state = ?, result_code = ?, updated_at = datetime('now','localtime')
    WHERE order_id = ? AND state = 'sending'`).run(state, code, orderId);
}

async function sendReady(orderId) {
  // Commit the single-use claim before any network I/O, also across processes/restarts.
  const record = db.prepare(`UPDATE pickup_notifications SET state = 'sending', updated_at = datetime('now','localtime')
    WHERE order_id = ? AND state = 'bound' AND EXISTS (SELECT 1 FROM orders WHERE id = ? AND status = 'ready')
    RETURNING user_id, openid, template_id, appid`).get(orderId, orderId);
  if (!record) return;
  const config = configuration();
  const valid = (o) => o && o.user_id === record.user_id && o.openid === record.openid && isPayableRecipient(o, o.openid);
  if (!config || record.template_id !== config.templateId || record.appid !== wx.appid || !valid(currentOrder(orderId))) {
    return finish(orderId, 'skipped', 'ineligible');
  }
  let token;
  try { token = await getAccessToken(); } catch { return finish(orderId, 'failed', 'token'); }
  // A refund or pickup can complete while the access token is being fetched.
  const order = currentOrder(orderId);
  if (!valid(order)) return finish(orderId, 'skipped', 'ineligible');
  const values = {
    pickupNo: order.pickup_no, orderNo: order.order_no, readyAt: order.ready_at.slice(0, 16),
    shopName: Array.from(settings.get('shop_name') || '').slice(0, 20).join(''), notice: '已出餐，请凭取餐号到店领取',
  };
  const data = Object.fromEntries(config.entries.map(([key, source]) => [key, { value: values[source] }]));
  // Even a timeout/invalid response may have consumed the one-time permission.
  let result;
  try {
    const response = await fetch(`https://api.weixin.qq.com/cgi-bin/message/subscribe/send?${new URLSearchParams({ access_token: token })}`, {
      method: 'POST', redirect: 'error', headers: { 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(8000),
      body: JSON.stringify({ touser: record.openid, template_id: record.template_id, page: `pages/order-detail/order-detail?id=${orderId}`, miniprogram_state: config.stage, data }),
    });
    if (response.ok) result = await response.json();
  } catch { /* Ambiguous transport outcome. Never retry a message POST. */ }
  if (!Number.isInteger(result?.errcode)) return finish(orderId, 'unknown', 'unconfirmed');
  if ([40001, 40014, 42001].includes(result.errcode)) invalidateAccessToken(token);
  return finish(orderId, result.errcode === 0 ? 'accepted' : 'failed', String(result.errcode));
}

module.exports = { describe, bind, sendReady };
