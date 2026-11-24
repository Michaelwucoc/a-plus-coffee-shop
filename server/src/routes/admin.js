const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const express = require('express');
const multer = require('multer');
const bcrypt = require('bcryptjs');
const config = require('../config');
const { db, settings, now } = require('../db');
const { ok, fail, toInt, parseJSON } = require('../util');
const { signToken, adminAuth } = require('../auth');
const pricing = require('../services/pricing');
const coupons = require('../services/coupons');
const orders = require('../services/orders');
const epay = require('../services/epay');

const r = express.Router();

/* ---------------- 登录 ---------------- */

const loginFails = new Map(); // ip -> { n, until }
r.post('/login', (req, res) => {
  const ip = req.ip;
  const rec = loginFails.get(ip);
  if (rec && rec.until > Date.now()) fail('尝试次数过多，请 5 分钟后再试', 429);
  const { username, password } = req.body || {};
  const a = db.prepare('SELECT * FROM admins WHERE username = ?').get(String(username || ''));
  if (!a || !bcrypt.compareSync(String(password || ''), a.password_hash)) {
    const n = (rec?.n || 0) + 1;
    loginFails.set(ip, { n, until: n >= 5 ? Date.now() + 5 * 60000 : 0 });
    fail('账号或密码错误', 401);
  }
  loginFails.delete(ip);
  ok(res, { token: signToken({ kind: 'admin', aid: a.id, username: a.username }, '7d'), username: a.username });
});

r.use(adminAuth);

r.post('/password', (req, res) => {
  const { oldPassword, newPassword } = req.body || {};
  const a = db.prepare('SELECT * FROM admins WHERE id = ?').get(req.admin.aid);
  if (!a || !bcrypt.compareSync(String(oldPassword || ''), a.password_hash)) fail('原密码错误');
  if (!newPassword || String(newPassword).length < 8) fail('新密码至少 8 位');
  db.prepare('UPDATE admins SET password_hash = ? WHERE id = ?').run(bcrypt.hashSync(String(newPassword), 10), a.id);
  ok(res, true);
});

/* ---------------- 概览 ---------------- */

r.get('/dashboard', (_req, res) => {
  const PAID = "status IN ('paid','making','ready','completed')";
  const today = db.prepare(`SELECT COUNT(*) orders, COALESCE(SUM(total),0) revenue, COALESCE(SUM(discount),0) discount
    FROM orders WHERE ${PAID} AND date(paid_at) = date('now','localtime')`).get();
  const yesterday = db.prepare(`SELECT COUNT(*) orders, COALESCE(SUM(total),0) revenue
    FROM orders WHERE ${PAID} AND date(paid_at) = date('now','localtime','-1 day')`).get();
  const pending = db.prepare("SELECT COUNT(*) n FROM orders WHERE status IN ('paid','making')").get().n;
  const ready = db.prepare("SELECT COUNT(*) n FROM orders WHERE status = 'ready'").get().n;
  const newUsers = db.prepare("SELECT COUNT(*) n FROM users WHERE date(created_at) = date('now','localtime')").get().n;
  const trend = db.prepare(`SELECT date(paid_at) d, COUNT(*) orders, SUM(total) revenue FROM orders
    WHERE ${PAID} AND date(paid_at) >= date('now','localtime','-13 day') GROUP BY d ORDER BY d`).all();
  const days = [];
  for (let i = 13; i >= 0; i--) {
    const d = now(-i * 86400000).slice(0, 10);
    const hit = trend.find((t) => t.d === d);
    days.push({ date: d, orders: hit ? hit.orders : 0, revenue: hit ? hit.revenue : 0 });
  }
  const top = db.prepare(`SELECT oi.name, SUM(oi.qty) qty, SUM(oi.qty * oi.unit_price) amount FROM order_items oi
    JOIN orders o ON o.id = oi.order_id WHERE o.${PAID} AND date(o.paid_at) >= date('now','localtime','-29 day')
    GROUP BY oi.name ORDER BY qty DESC LIMIT 8`).all();
  const hours = db.prepare(`SELECT CAST(strftime('%H', paid_at) AS INTEGER) h, COUNT(*) n FROM orders
    WHERE ${PAID} AND date(paid_at) >= date('now','localtime','-6 day') GROUP BY h`).all();
  ok(res, { today, yesterday, pending, ready, newUsers, days, top, hours, isOpen: settings.get('is_open') === '1' });
});

/* ---------------- 分类 ---------------- */

r.get('/categories', (_req, res) => {
  ok(res, db.prepare(`SELECT c.*, (SELECT COUNT(*) FROM products p WHERE p.category_id = c.id) AS count
    FROM categories c ORDER BY sort, id`).all());
});
r.post('/categories', (req, res) => {
  const { name, name_en = '', note = '', sort = 0 } = req.body || {};
  if (!name) fail('请填写分类名称');
  const id = db.prepare('INSERT INTO categories(name, name_en, note, sort) VALUES (?,?,?,?)').run(name, name_en, note, toInt(sort)).lastInsertRowid;
  ok(res, { id });
});
r.put('/categories/:id', (req, res) => {
  const { name, name_en = '', note = '', sort = 0 } = req.body || {};
  if (!name) fail('请填写分类名称');
  db.prepare('UPDATE categories SET name = ?, name_en = ?, note = ?, sort = ? WHERE id = ?').run(name, name_en, note, toInt(sort), toInt(req.params.id));
  ok(res, true);
});
r.delete('/categories/:id', (req, res) => {
  const { n } = db.prepare('SELECT COUNT(*) n FROM products WHERE category_id = ?').get(toInt(req.params.id));
  if (n) fail('该分类下还有商品，请先移走或删除');
  db.prepare('DELETE FROM categories WHERE id = ?').run(toInt(req.params.id));
  ok(res, true);
});

/* ---------------- 商品 ---------------- */

r.get('/products', (req, res) => {
  const where = [];
  const args = [];
  if (req.query.categoryId) { where.push('category_id = ?'); args.push(toInt(req.query.categoryId)); }
  if (req.query.keyword) { where.push('(name LIKE ? OR name_en LIKE ?)'); args.push(`%${req.query.keyword}%`, `%${req.query.keyword}%`); }
  const sql = `SELECT * FROM products ${where.length ? `WHERE ${where.join(' AND ')}` : ''} ORDER BY category_id, sort, id`;
  ok(res, db.prepare(sql).all(...args).map(pricing.publicProduct));
});

function productFields(b) {
  if (!b.name) fail('请填写商品名称');
  if (!db.prepare('SELECT id FROM categories WHERE id = ?').get(toInt(b.categoryId))) fail('请选择分类');
  const price = Math.round(Number(b.price));
  if (!(price > 0)) fail('价格必须大于 0');
  const tags = Array.isArray(b.tags) ? b.tags.map(String).filter(Boolean).slice(0, 4) : [];
  return [
    toInt(b.categoryId), String(b.name).trim(), String(b.nameEn || '').trim(), String(b.description || ''), price,
    String(b.image || ''), JSON.stringify(tags), JSON.stringify(pricing.normalizeOptions(b.options)),
    ['on', 'soldout', 'off'].includes(b.status) ? b.status : 'on', toInt(b.sort),
  ];
}

r.post('/products', (req, res) => {
  const id = db.prepare(`INSERT INTO products(category_id, name, name_en, description, price, image, tags, options, status, sort)
    VALUES (?,?,?,?,?,?,?,?,?,?)`).run(...productFields(req.body || {})).lastInsertRowid;
  ok(res, { id });
});
r.put('/products/:id', (req, res) => {
  db.prepare(`UPDATE products SET category_id = ?, name = ?, name_en = ?, description = ?, price = ?, image = ?, tags = ?,
    options = ?, status = ?, sort = ? WHERE id = ?`).run(...productFields(req.body || {}), toInt(req.params.id));
  ok(res, true);
});
r.patch('/products/:id/status', (req, res) => {
  const { status } = req.body || {};
  if (!['on', 'soldout', 'off'].includes(status)) fail('状态不正确');
  db.prepare('UPDATE products SET status = ? WHERE id = ?').run(status, toInt(req.params.id));
  ok(res, true);
});
r.delete('/products/:id', (req, res) => {
  db.prepare('DELETE FROM products WHERE id = ?').run(toInt(req.params.id));
  ok(res, true);
});

/* ---------------- 图片上传 ---------------- */

fs.mkdirSync(config.uploadDir, { recursive: true });
const upload = multer({
  storage: multer.diskStorage({
    destination: config.uploadDir,
    filename: (_req, file, cb) => {
      const ext = (path.extname(file.originalname) || '.jpg').toLowerCase();
      cb(null, `${Date.now()}_${crypto.randomBytes(4).toString('hex')}${ext}`);
    },
  }),
  limits: { fileSize: 3 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => cb(null, /^image\/(png|jpe?g|webp|gif)$/.test(file.mimetype)),
});
r.post('/upload', upload.single('file'), (req, res) => {
  if (!req.file) fail('请上传 3MB 以内的图片（png/jpg/webp）');
  ok(res, { url: `${config.publicUrl}/uploads/${req.file.filename}` });
});

/* ---------------- 订单 ---------------- */

r.get('/orders', (req, res) => {
  const where = [];
  const args = [];
  const { status, keyword, date } = req.query;
  if (status && status !== 'all') {
    if (status === 'todo') where.push("status IN ('paid','making')");
    else { where.push('status = ?'); args.push(status); }
  }
  if (keyword) {
    where.push('(order_no LIKE ? OR pickup_no = ? OR user_id IN (SELECT id FROM users WHERE phone LIKE ? OR nickname LIKE ?))');
    args.push(`%${keyword}%`, String(keyword).toUpperCase(), `%${keyword}%`, `%${keyword}%`);
  }
  if (date) { where.push('date(created_at) = ?'); args.push(date); }
  const w = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const page = Math.max(1, toInt(req.query.page, 1));
  const size = Math.min(100, Math.max(1, toInt(req.query.size, 20)));
  const total = db.prepare(`SELECT COUNT(*) n FROM orders ${w}`).get(...args).n;
  const rows = db.prepare(`SELECT * FROM orders ${w} ORDER BY id DESC LIMIT ? OFFSET ?`).all(...args, size, (page - 1) * size);
  ok(res, { total, list: rows.map((o) => orders.view(o, { withUser: true })) });
});

r.get('/orders/:id', (req, res) => {
  const o = orders.get(toInt(req.params.id));
  if (!o) fail('订单不存在', 404);
  const logs = db.prepare('SELECT kind, ok, payload, created_at FROM pay_logs WHERE order_no = ? ORDER BY id').all(o.order_no);
  ok(res, { ...orders.view(o, { withUser: true }), payLogs: logs });
});

r.post('/orders/:id/advance', (req, res) => {
  ok(res, orders.view(orders.advance(toInt(req.params.id), (req.body || {}).to)));
});

r.post('/orders/:id/cancel', (req, res) => {
  ok(res, orders.view(orders.cancel(toInt(req.params.id), (req.body || {}).reason || '商家取消')));
});

/** 退款：已配置易支付时调用退款接口；manual=true 表示已线下退款，仅改状态 */
r.post('/orders/:id/refund', async (req, res) => {
  const o = orders.get(toInt(req.params.id));
  if (!o) fail('订单不存在', 404);
  if (!['paid', 'making', 'ready', 'completed'].includes(o.status)) fail('该订单不可退款');
  const manual = Boolean((req.body || {}).manual);
  if (!manual && o.pay_type !== 'mock') {
    if (!config.epay.configured) fail('未配置易支付，请选择“已线下退款”');
    const result = await epay.refund(o);
    if (!result.ok) fail(`退款失败：${result.msg || '支付平台未返回成功'}`);
  }
  ok(res, orders.view(orders.markRefunded(o.id)));
});

/** 手动向易支付查单补单 */
r.post('/orders/:id/sync', async (req, res) => {
  const o = orders.get(toInt(req.params.id));
  if (!o) fail('订单不存在', 404);
  if (!config.epay.configured) fail('未配置易支付');
  const q = await epay.queryOrder(o.order_no);
  if (!q.paid) fail('支付平台显示该订单未支付');
  const result = orders.markPaid(o.order_no, { tradeNo: q.tradeNo, payType: q.type, money: q.money });
  if (!result.ok) fail(`补单失败：${result.reason}`);
  ok(res, orders.view(result.order));
});

/* ---------------- 优惠券 ---------------- */

r.get('/coupons', (_req, res) => {
  const rows = db.prepare(`SELECT c.*, (SELECT COUNT(*) FROM user_coupons uc WHERE uc.coupon_id = c.id AND uc.status = 'used') used
    FROM coupons c ORDER BY id DESC`).all();
  ok(res, rows.map((c) => ({ ...coupons.publicCoupon(c), used: c.used })));
});

function couponFields(b) {
  if (!b.name) fail('请填写券名称');
  const type = b.type === 'discount' ? 'discount' : 'cash';
  const value = toInt(b.value);
  if (type === 'cash' && !(value > 0)) fail('减免金额必须大于 0');
  if (type === 'discount' && !(value >= 10 && value <= 99)) fail('折扣请填写 10~99（如 85 表示 8.5 折）');
  const code = String(b.code || '').trim() || null;
  return [
    String(b.name).trim(), type, value, Math.max(0, toInt(b.maxOff)), Math.max(0, toInt(b.minAmount)),
    Math.max(0, toInt(b.total)), Math.max(0, toInt(b.perUser, 1)), Math.max(0, toInt(b.validDays, 7)),
    b.startAt || null, b.endAt || null, b.claimable ? 1 : 0, code, String(b.description || ''), b.active === false ? 0 : 1,
  ];
}

function assertCodeUnique(code, id = 0) {
  if (!code) return;
  if (db.prepare('SELECT id FROM coupons WHERE code = ? COLLATE NOCASE AND id != ?').get(code, id)) fail('兑换码已被其它券使用');
}

r.post('/coupons', (req, res) => {
  const f = couponFields(req.body || {});
  assertCodeUnique(f[11]);
  const id = db.prepare(`INSERT INTO coupons(name, type, value, max_off, min_amount, total, per_user, valid_days, start_at, end_at,
    claimable, code, description, active) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)`).run(...f).lastInsertRowid;
  ok(res, { id });
});
r.put('/coupons/:id', (req, res) => {
  const f = couponFields(req.body || {});
  assertCodeUnique(f[11], toInt(req.params.id));
  db.prepare(`UPDATE coupons SET name=?, type=?, value=?, max_off=?, min_amount=?, total=?, per_user=?, valid_days=?, start_at=?,
    end_at=?, claimable=?, code=?, description=?, active=? WHERE id = ?`).run(...f, toInt(req.params.id));
  ok(res, true);
});
r.delete('/coupons/:id', (req, res) => {
  const id = toInt(req.params.id);
  const { n } = db.prepare('SELECT COUNT(*) n FROM user_coupons WHERE coupon_id = ?').get(id);
  if (n) {
    db.prepare('UPDATE coupons SET active = 0 WHERE id = ?').run(id);
    return ok(res, { disabled: true });
  }
  db.prepare('DELETE FROM coupons WHERE id = ?').run(id);
  ok(res, { deleted: true });
});
/** 定向发券：userIds 为空数组则发给全部用户 */
r.post('/coupons/:id/gift', (req, res) => {
  const id = toInt(req.params.id);
  let { userIds } = req.body || {};
  if (!Array.isArray(userIds) || userIds.length === 0) userIds = db.prepare('SELECT id FROM users').all().map((u) => u.id);
  let success = 0;
  const errors = [];
  for (const uid of userIds) {
    try { coupons.grant(toInt(uid), id, 'gift', { ignoreLimit: true }); success++; } catch (e) { errors.push(e.message); }
  }
  ok(res, { success, failed: userIds.length - success, reason: errors[0] || '' });
});

/* ---------------- 用户 ---------------- */

r.get('/users', (req, res) => {
  const kw = req.query.keyword ? `%${req.query.keyword}%` : null;
  const page = Math.max(1, toInt(req.query.page, 1));
  const size = Math.min(100, Math.max(1, toInt(req.query.size, 20)));
  const w = kw ? 'WHERE (nickname LIKE ? OR phone LIKE ? OR CAST(id AS TEXT) = ?)' : '';
  const args = kw ? [kw, kw, String(req.query.keyword)] : [];
  if (req.query.role) {
    const extra = `${w ? ' AND' : 'WHERE'} role = ?`;
    args.push(req.query.role);
    return ok(res, listUsers(w + extra, args, page, size));
  }
  ok(res, listUsers(w, args, page, size));
});

function listUsers(w, args, page, size) {
  const total = db.prepare(`SELECT COUNT(*) n FROM users ${w}`).get(...args).n;
  const list = db.prepare(`SELECT u.id, u.nickname, u.avatar, u.phone, u.role, u.created_at,
      (SELECT COUNT(*) FROM orders o WHERE o.user_id = u.id AND o.status IN ('paid','making','ready','completed')) orders,
      (SELECT COALESCE(SUM(total),0) FROM orders o WHERE o.user_id = u.id AND o.status IN ('paid','making','ready','completed')) spent
    FROM users u ${w} ORDER BY u.id DESC LIMIT ? OFFSET ?`).all(...args, size, (page - 1) * size);
  return { total, list };
}

r.patch('/users/:id/role', (req, res) => {
  const role = (req.body || {}).role === 'staff' ? 'staff' : 'customer';
  db.prepare('UPDATE users SET role = ? WHERE id = ?').run(role, toInt(req.params.id));
  ok(res, true);
});

/* ---------------- 设置 ---------------- */

r.get('/settings', (_req, res) => {
  ok(res, {
    ...settings.all(),
    _epay: {
      configured: config.epay.configured, api: config.epay.api, pid: config.epay.pid, types: config.epay.types,
      useMapi: config.epay.useMapi, notifyUrl: `${config.publicUrl}/api/pay/notify`,
    },
    _wx: { devMode: config.wx.devMode, appid: config.wx.appid },
    _mockPay: config.allowMockPay,
  });
});
r.put('/settings', (req, res) => {
  const b = req.body || {};
  for (const k of settings.keys) if (b[k] !== undefined) settings.set(k, b[k]);
  ok(res, settings.all());
});

r.get('/pay-logs', (_req, res) => {
  ok(res, db.prepare('SELECT * FROM pay_logs ORDER BY id DESC LIMIT 200').all().map((l) => ({ ...l, payload: parseJSON(l.payload, l.payload) })));
});

module.exports = r;
