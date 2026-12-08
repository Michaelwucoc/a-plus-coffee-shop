const express = require('express');
const QRCode = require('qrcode');
const config = require('../config');
const { db, settings } = require('../db');
const { ok, fail, toInt } = require('../util');
const { signToken, userAuth, staffAuth } = require('../auth');
const pricing = require('../services/pricing');
const coupons = require('../services/coupons');
const orders = require('../services/orders');
const epay = require('../services/epay');
const hours = require('../services/hours');
const { exchangePhoneCode } = require('../services/wechat-phone');

const r = express.Router();

/* ---------------- 登录 ---------------- */

async function code2openid(code) {
  const qs = new URLSearchParams({
    appid: config.wx.appid, secret: config.wx.secret, js_code: code, grant_type: 'authorization_code',
  });
  let data;
  try {
    const res = await fetch(`https://api.weixin.qq.com/sns/jscode2session?${qs}`, { signal: AbortSignal.timeout(8000), redirect: 'error' });
    if (!res.ok) throw new Error();
    data = await res.json();
  } catch { fail('微信登录服务暂不可用', 503); }
  if (data?.errcode || typeof data?.openid !== 'string' || !data.openid) fail('微信登录失败，请重试');
  return data.openid;
}

function userView(u) {
  return { id: u.id, nickname: u.nickname, avatar: u.avatar, phone: u.phone, role: u.role, createdAt: u.created_at };
}

r.post('/login', async (req, res) => {
  const { code, devId } = req.body || {};
  let openid;
  if (config.wx.devMode) {
    // 未配置 AppSecret：开发模式，用设备本地 ID 区分用户
    if (!devId || !/^[\w-]{6,64}$/.test(devId)) fail('开发模式需要 devId');
    openid = `dev_${devId}`;
  } else {
    if (!code) fail('缺少 code');
    openid = await code2openid(code);
  }
  let user = db.prepare('SELECT * FROM users WHERE openid = ?').get(openid);
  let isNew = false;
  if (!user) {
    const id = db.prepare('INSERT INTO users(openid, nickname) VALUES (?, ?)').run(openid, '').lastInsertRowid;
    user = db.prepare('SELECT * FROM users WHERE id = ?').get(id);
    isNew = true;
    const newbie = toInt(settings.get('newbie_coupon_id'));
    if (newbie) {
      try { coupons.grant(user.id, newbie, 'newbie'); } catch { /* 券已停用或领完 */ }
    }
  }
  ok(res, { token: signToken({ kind: 'user', uid: user.id }), user: userView(user), isNew });
});

r.get('/me', userAuth, (req, res) => {
  const u = req.user;
  const stats = db.prepare(`SELECT
      (SELECT COUNT(*) FROM user_coupons WHERE user_id = ? AND status = 'unused' AND expires_at >= datetime('now','localtime')) AS coupons,
      (SELECT COUNT(*) FROM orders WHERE user_id = ? AND status IN ('paid','making','ready')) AS active,
      (SELECT COUNT(*) FROM orders WHERE user_id = ? AND status = 'completed') AS completed`).get(u.id, u.id, u.id);
  ok(res, { ...userView(u), stats });
});

r.put('/me', userAuth, async (req, res) => {
  const { nickname, avatar, phone, phoneCode } = req.body || {};
  if (nickname != null && (typeof nickname !== 'string' || [...nickname.trim()].length > 20)) fail('昵称最多 20 个字');
  if (avatar != null && (typeof avatar !== 'string' || avatar.length > 500)) fail('头像地址无效');
  if (phone != null && phoneCode != null) fail('请选择一种手机号填写方式');
  if (phone != null && (typeof phone !== 'string' || !/^(?:\d{11}|\+[1-9]\d{6,14})?$/.test(phone.trim()))) fail('手机号格式无效');
  const savedPhone = phoneCode == null ? phone?.trim() : await exchangePhoneCode(phoneCode);
  const uid = req.user.id;
  // Preserve omitted fields at UPDATE time, including concurrent changes during code exchange.
  db.prepare(`UPDATE users SET nickname = COALESCE(?, nickname), avatar = COALESCE(?, avatar),
    phone = COALESCE(?, phone) WHERE id = ?`).run(nickname?.trim() ?? null, avatar ?? null, savedPhone ?? null, uid);
  ok(res, userView(db.prepare('SELECT * FROM users WHERE id = ?').get(uid)));
});

/* ---------------- 门店 & 菜单 ---------------- */

function shopInfo() {
  const s = settings.all();
  const status = hours.shopStatus();
  const today = status.todayHours;
  let businessHours = s.business_hours;
  if (today) {
    businessHours = today.enabled
      ? today.ranges.map(({ start, end }) => `${start}–${end}`).join(' / ')
      : '今日休息';
  }
  return {
    name: s.shop_name,
    nameEn: s.shop_name_en,
    slogan: s.slogan,
    notice: s.notice,
    address: s.address,
    phone: s.phone,
    businessHours,
    ...status,
    payTypes: config.epay.configured
      ? config.epay.types.map((t) => ({ type: t, name: epay.TYPE_NAMES[t] || t }))
      : config.allowMockPay ? [{ type: 'mock', name: '模拟支付（测试）' }] : [],
    mockPay: config.allowMockPay,
  };
}

r.get('/shop', (_req, res) => {
  const { n } = db.prepare("SELECT COUNT(*) n FROM orders WHERE status IN ('paid','making')").get();
  ok(res, { ...shopInfo(), queue: n });
});

r.get('/menu', (_req, res) => {
  const cats = db.prepare('SELECT * FROM categories ORDER BY sort, id').all();
  const prods = db.prepare("SELECT * FROM products WHERE status != 'off' ORDER BY sort, id").all().map(pricing.publicProduct);
  const out = cats
    .map((c) => ({
      id: c.id, name: c.name, nameEn: c.name_en, note: c.note,
      products: prods.filter((p) => p.categoryId === c.id),
    }))
    .filter((c) => c.products.length);
  ok(res, out);
});

/* ---------------- 结算 & 订单 ---------------- */

r.post('/checkout/preview', userAuth, (req, res) => {
  const { cart, userCouponId } = req.body || {};
  ok(res, orders.preview(req.user.id, cart, userCouponId));
});

r.post('/orders', userAuth, (req, res) => {
  const o = orders.create(req.user.id, req.body || {});
  ok(res, orders.view(o));
});

r.get('/orders', userAuth, (req, res) => {
  ok(res, orders.listForUser(req.user.id, {
    tab: req.query.tab || 'all',
    page: Math.max(1, toInt(req.query.page, 1)),
    size: Math.min(30, Math.max(1, toInt(req.query.size, 10))),
  }));
});

const pickupNotifications = require('../services/pickup-notifications');

function ownOrder(req) {
  const o = orders.get(toInt(req.params.id));
  if (!o || o.user_id !== req.user.id) fail('订单不存在', 404);
  return o;
}

r.get('/orders/:id', userAuth, (req, res) => {
  const o = ownOrder(req);
  ok(res, { ...orders.view(o), queueAhead: orders.queueAhead(o), pickupNotification: pickupNotifications.describe(o, req.user) });
});

r.post('/orders/:id/pickup-subscription', userAuth, (req, res) => {
  const orderId = Number(req.params.id);
  if (!Number.isSafeInteger(orderId) || orderId < 1) fail('订单不存在', 404);
  ok(res, pickupNotifications.bind(orderId, req.user.id, req.body));
});

r.post('/orders/:id/cancel', userAuth, (req, res) => {
  const o = ownOrder(req);
  ok(res, orders.view(orders.cancel(o.id, '用户取消')));
});

/* ---------------- 支付（易支付，个人主体：二维码 / 复制链接） ---------------- */

r.post('/orders/:id/pay', userAuth, async (req, res) => {
  const o = ownOrder(req);
  if (o.status !== 'pending') fail('订单已支付或已关闭');
  const type = String((req.body || {}).type || '');
  if (type === 'mock') {
    if (!config.allowMockPay) fail('模拟支付未开启');
    db.prepare("UPDATE orders SET pay_type = 'mock' WHERE id = ?").run(o.id);
    return ok(res, { mode: 'mock' });
  }
  if (!config.epay.configured) fail('支付未配置，请联系店员');
  if (!config.epay.types.includes(type)) fail('不支持的支付方式');

  // 同一订单同一支付方式重复进入时复用已生成的链接
  let { pay_url: payUrl, pay_qr: qrContent } = o;
  if (!(o.pay_type === type && payUrl)) {
    const created = await epay.createPayment(o, type, req.ip);
    payUrl = created.payUrl;
    qrContent = created.qrContent;
    db.prepare('UPDATE orders SET pay_type = ?, pay_url = ?, pay_qr = ? WHERE id = ?').run(type, payUrl, qrContent, o.id);
  }
  const qrImage = await QRCode.toDataURL(qrContent, { margin: 1, width: 480, errorCorrectionLevel: 'M' });
  ok(res, { mode: 'qrcode', type, typeName: epay.TYPE_NAMES[type] || type, payUrl, qrImage, expireAt: o.expire_at, total: o.total });
});

/** 轮询支付结果：本地未到账时向易支付主动查单（防止异步通知丢失） */
r.get('/orders/:id/pay-status', userAuth, async (req, res) => {
  let o = ownOrder(req);
  if (['pending', 'cancelled'].includes(o.status) && config.epay.configured && o.pay_type && o.pay_type !== 'mock') {
    const q = await epay.queryOrder(o.order_no);
    if (q.paid) {
      orders.markPaid(o.order_no, { tradeNo: q.tradeNo, payType: q.type, money: q.money });
      o = orders.get(o.id);
    }
  }
  ok(res, { status: o.status, paid: ['paid','making','ready','completed'].includes(o.status), pickupNo: o.pickup_no });
});

r.post('/orders/:id/mock-pay', userAuth, (req, res) => {
  if (!config.allowMockPay) fail('模拟支付未开启');
  const o = ownOrder(req);
  if (o.status !== 'pending') fail('订单已支付或已关闭');
  const result = orders.markPaid(o.order_no, { tradeNo: `MOCK${Date.now()}`, payType: 'mock', money: o.total });
  ok(res, orders.view(result.order));
});

/* ---------------- 优惠券 ---------------- */

r.get('/coupons/mine', userAuth, (req, res) => ok(res, coupons.listUserCoupons(req.user.id)));
r.get('/coupons/center', userAuth, (req, res) => ok(res, coupons.claimCenter(req.user.id)));
r.post('/coupons/:id/claim', userAuth, (req, res) => {
  coupons.grant(req.user.id, toInt(req.params.id), 'claim');
  ok(res, true);
});
r.post('/coupons/redeem', userAuth, (req, res) => {
  coupons.redeemCode(req.user.id, (req.body || {}).code);
  ok(res, true);
});

/* ---------------- 店员端 ---------------- */

r.get('/staff/orders', staffAuth, (req, res) => {
  const tab = req.query.tab || 'todo';
  const map = {
    todo: "status IN ('paid','making')",
    ready: "status = 'ready'",
    done: "status = 'completed' AND date(completed_at) = date('now','localtime')",
  };
  const where = map[tab] || map.todo;
  const sort = tab === 'done' ? 'completed_at DESC' : 'paid_at ASC';
  const rows = db.prepare(`SELECT * FROM orders WHERE ${where} ORDER BY ${sort} LIMIT 100`).all();
  const counts = db.prepare(`SELECT
      SUM(status IN ('paid','making')) todo, SUM(status = 'ready') ready,
      SUM(status = 'completed' AND date(completed_at) = date('now','localtime')) done FROM orders`).get();
  ok(res, { list: rows.map((o) => orders.view(o)), counts });
});

r.post('/staff/orders/:id/advance', staffAuth, (req, res) => {
  ok(res, orders.view(orders.advance(toInt(req.params.id), (req.body || {}).to)));
});

r.post('/staff/verify', staffAuth, (req, res) => {
  const no = String(req.body?.pickupNo || '').trim();
  const matches = db.prepare("SELECT id, status FROM orders WHERE pickup_no = ? COLLATE NOCASE AND status IN ('paid','making','ready') LIMIT 2").all(no);
  if (matches.length > 1) fail('有同号订单，请在出餐列表中核对后操作', 409);
  if (!matches.length) fail('没有找到待取餐的订单');
  if (matches[0].status !== 'ready') fail('该订单尚未出餐', 409);
  ok(res, orders.view(orders.advance(matches[0].id, 'completed')));
});

r.post('/staff/toggle-open', staffAuth, (req, res) => {
  ok(res, hours.setManualMode(req.body?.mode));
});

/* ---------------- 取餐大屏 ---------------- */

r.get('/board', (_req, res) => {
  const rows = db.prepare(`SELECT pickup_no, status FROM orders
    WHERE status IN ('paid','making','ready') AND pickup_no IS NOT NULL ORDER BY paid_at, id`).all();
  ok(res, {
    shop: settings.get('shop_name'),
    making: rows.filter((x) => x.status !== 'ready').map((x) => x.pickup_no),
    ready: rows.filter((x) => x.status === 'ready').map((x) => x.pickup_no),
  });
});

module.exports = r;
