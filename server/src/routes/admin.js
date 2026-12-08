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
const shopHours = require('../services/hours');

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
    WHERE ${PAID} AND date(paid_at) >= date('now','localtime','-29 day') GROUP BY d ORDER BY d`).all();
  const days = [];
  for (let i = 29; i >= 0; i--) {
    const d = now(-i * 86400000).slice(0, 10);
    const hit = trend.find((t) => t.d === d);
    days.push({ date: d, orders: hit ? hit.orders : 0, revenue: hit ? hit.revenue : 0 });
  }
  const top = db.prepare(`SELECT oi.name, SUM(oi.qty) qty, SUM(oi.qty * oi.unit_price) amount FROM order_items oi
    JOIN orders o ON o.id = oi.order_id WHERE o.${PAID} AND date(o.paid_at) >= date('now','localtime','-29 day')
    GROUP BY oi.name ORDER BY qty DESC LIMIT 8`).all();
  const hours = db.prepare(`SELECT CAST(strftime('%H', paid_at) AS INTEGER) h, COUNT(*) n FROM orders
    WHERE ${PAID} AND date(paid_at) >= date('now','localtime','-6 day') GROUP BY h`).all();
  const payMix = db.prepare(`SELECT COALESCE(pay_type, 'unknown') type, COUNT(*) orders, SUM(total) revenue FROM orders
    WHERE ${PAID} AND date(paid_at) >= date('now','localtime','-29 day') GROUP BY type ORDER BY revenue DESC`).all();
  const customers = db.prepare(`SELECT COUNT(DISTINCT user_id) buyers,
      COUNT(DISTINCT CASE WHEN first_paid >= date('now','localtime','-29 day') THEN user_id END) newBuyers
    FROM (SELECT user_id, MIN(date(paid_at)) first_paid, MAX(date(paid_at)) last_paid FROM orders WHERE ${PAID} GROUP BY user_id)
    WHERE last_paid >= date('now','localtime','-29 day')`).get();
  ok(res, { today, yesterday, pending, ready, newUsers, days, top, hours, payMix, customers, ...shopHours.shopStatus() });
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
  const { changes } = db.prepare('UPDATE categories SET name = ?, name_en = ?, note = ?, sort = ? WHERE id = ?').run(name, name_en, note, toInt(sort), toInt(req.params.id));
  if (!changes) fail('分类不存在或已被删除', 404);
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
    ['on', 'soldout', 'off'].includes(b.status) ? b.status : 'on', toInt(b.sort), b.featured ? 1 : 0,
  ];
}

r.post('/products', (req, res) => {
  const id = db.prepare(`INSERT INTO products(category_id, name, name_en, description, price, image, tags, options, status, sort, featured)
    VALUES (?,?,?,?,?,?,?,?,?,?,?)`).run(...productFields(req.body || {})).lastInsertRowid;
  ok(res, { id });
});
r.put('/products/:id', (req, res) => {
  const run = db.prepare(`UPDATE products SET category_id = ?, name = ?, name_en = ?, description = ?, price = ?, image = ?, tags = ?,
    options = ?, status = ?, sort = ?, featured = ? WHERE id = ?`).run(...productFields(req.body || {}), toInt(req.params.id));
  if (!run.changes) fail('商品不存在或已被删除', 404);
  ok(res, true);
});
r.patch('/products/:id/status', (req, res) => {
  const { status } = req.body || {};
  if (!['on', 'soldout', 'off'].includes(status)) fail('状态不正确');
  const { changes } = db.prepare('UPDATE products SET status = ? WHERE id = ?').run(status, toInt(req.params.id));
  if (!changes) fail('商品不存在或已被删除', 404);
  ok(res, true);
});
// Quick edits from the product list: any of price (分), status, featured, category.
r.patch('/products/:id', (req, res) => {
  const b = req.body || {};
  const sets = [];
  const args = [];
  if (b.price !== undefined) {
    const price = Math.round(Number(b.price));
    if (!(price > 0)) fail('价格必须大于 0');
    sets.push('price = ?'); args.push(price);
  }
  if (b.status !== undefined) {
    if (!['on', 'soldout', 'off'].includes(b.status)) fail('状态不正确');
    sets.push('status = ?'); args.push(b.status);
  }
  if (b.featured !== undefined) { sets.push('featured = ?'); args.push(b.featured ? 1 : 0); }
  if (b.categoryId !== undefined) {
    if (!db.prepare('SELECT id FROM categories WHERE id = ?').get(toInt(b.categoryId))) fail('请选择分类');
    sets.push('category_id = ?'); args.push(toInt(b.categoryId));
  }
  if (!sets.length) fail('没有要修改的内容');
  const { changes } = db.prepare(`UPDATE products SET ${sets.join(', ')} WHERE id = ?`).run(...args, toInt(req.params.id));
  if (!changes) fail('商品不存在或已被删除', 404);
  ok(res, pricing.publicProduct(db.prepare('SELECT * FROM products WHERE id = ?').get(toInt(req.params.id))));
});
// Saves a new order for the given ids (e.g. one category after drag-and-drop).
r.post('/products/reorder', (req, res) => {
  const ids = Array.isArray(req.body && req.body.ids) ? req.body.ids.map(toInt).filter((id) => id > 0) : [];
  if (!ids.length || ids.length > 500) fail('排序数据不正确');
  const update = db.prepare('UPDATE products SET sort = ? WHERE id = ?');
  db.transaction(() => ids.forEach((id, index) => update.run((index + 1) * 10, id)))();
  ok(res, true);
});
r.delete('/products/:id', (req, res) => {
  db.prepare('DELETE FROM products WHERE id = ?').run(toInt(req.params.id));
  ok(res, true);
});

/* ---------------- 图片上传 ---------------- */

fs.mkdirSync(config.uploadDir, { recursive: true });
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 3 * 1024 * 1024, files: 1 } });

function imageExtension(buffer) {
  if (buffer.subarray(0, 8).equals(Buffer.from('89504e470d0a1a0a', 'hex'))) return 'png';
  if (buffer.subarray(0, 3).equals(Buffer.from('ffd8ff', 'hex'))) return 'jpg';
  if (buffer.toString('ascii', 0, 4) === 'RIFF' && buffer.toString('ascii', 8, 12) === 'WEBP') return 'webp';
  return null;
}

r.post('/upload', upload.single('file'), async (req, res) => {
  const ext = req.file && imageExtension(req.file.buffer);
  if (!ext) fail('请上传 3MB 以内的 PNG、JPG 或 WebP 图片');
  const filename = `${Date.now()}_${crypto.randomBytes(8).toString('hex')}.${ext}`;
  await fs.promises.writeFile(path.join(config.uploadDir, filename), req.file.buffer, { flag: 'wx' });
  ok(res, { url: `${config.publicUrl}/uploads/${filename}` });
});

/* ---------------- 订单 ---------------- */

const PAID_STATES = "('paid','making','ready','completed')";
const DAY = /^\d{4}-\d{2}-\d{2}$/;

function orderFilter(query) {
  const where = [];
  const args = [];
  const { status, keyword, date } = query;
  if (status && status !== 'all') {
    if (status === 'todo') where.push("status IN ('paid','making')");
    else { where.push('status = ?'); args.push(String(status)); }
  }
  if (keyword) {
    const kw = String(keyword).trim();
    where.push('(order_no LIKE ? OR pickup_no = ? OR user_id IN (SELECT id FROM users WHERE phone LIKE ? OR nickname LIKE ?))');
    args.push(`%${kw}%`, kw.toUpperCase(), `%${kw}%`, `%${kw}%`);
  }
  // `date` is kept for older clients; `from`/`to` are inclusive order dates.
  const from = DAY.test(query.from || '') ? query.from : DAY.test(date || '') ? date : '';
  const to = DAY.test(query.to || '') ? query.to : DAY.test(date || '') ? date : '';
  if (from && to && from > to) fail('开始日期不能晚于结束日期');
  if (from) { where.push('date(created_at) >= ?'); args.push(from); }
  if (to) { where.push('date(created_at) <= ?'); args.push(to); }
  return { w: where.length ? `WHERE ${where.join(' AND ')}` : '', args };
}

r.get('/orders', (req, res) => {
  const { w, args } = orderFilter(req.query);
  const page = Math.max(1, toInt(req.query.page, 1));
  const size = Math.min(100, Math.max(1, toInt(req.query.size, 20)));
  const total = db.prepare(`SELECT COUNT(*) n FROM orders ${w}`).get(...args).n;
  const paid = db.prepare(`SELECT COUNT(*) orders, COALESCE(SUM(total),0) revenue, COALESCE(SUM(discount),0) discount
    FROM orders ${w ? `${w} AND` : 'WHERE'} status IN ${PAID_STATES}`).get(...args);
  const rows = db.prepare(`SELECT * FROM orders ${w} ORDER BY id DESC LIMIT ? OFFSET ?`).all(...args, size, (page - 1) * size);
  ok(res, { total, paid, list: rows.map((o) => orders.view(o, { withUser: true })) });
});

const EXPORT_LIMIT = 10000;
const csvCell = (value) => {
  let text = value === null || value === undefined ? '' : String(value);
  // Keep spreadsheet apps from evaluating customer-entered text as formulas.
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};
const yuanText = (fen) => (Number(fen || 0) / 100).toFixed(2);

r.get('/orders/export', (req, res) => {
  const { w, args } = orderFilter(req.query);
  const total = db.prepare(`SELECT COUNT(*) n FROM orders ${w}`).get(...args).n;
  if (total > EXPORT_LIMIT) fail(`符合条件的订单有 ${total} 单，请缩小日期范围后再导出（单次最多 ${EXPORT_LIMIT} 单）`);
  const rows = db.prepare(`SELECT * FROM orders ${w} ORDER BY id`).all(...args);
  const header = ['订单号', '取餐号', '状态', '下单时间', '支付时间', '顾客ID', '昵称', '手机', '商品', '小计', '优惠', '实付', '优惠券', '支付方式', '支付流水号', '备注', '取消原因', '退款时间'];
  const lines = [header.map(csvCell).join(',')];
  for (const row of rows) {
    const o = orders.view(row, { withUser: true });
    lines.push([
      o.orderNo, o.pickupNo, o.statusText, o.createdAt, o.paidAt, o.user?.id, o.user?.nickname, o.user?.phone,
      o.items.map((i) => `${i.name}${i.spec ? `(${i.spec})` : ''}×${i.qty}`).join('；'),
      yuanText(o.subtotal), yuanText(o.discount), yuanText(o.total), o.couponName, o.payType, o.tradeNo, o.remark, o.cancelReason, o.refundedAt,
    ].map(csvCell).join(','));
  }
  const stamp = now().slice(0, 10);
  res.set('Content-Type', 'text/csv; charset=utf-8');
  res.set('Content-Disposition', `attachment; filename="orders-${stamp}.csv"`);
  res.send(`\ufeff${lines.join('\r\n')}\r\n`);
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

const finishRefund = db.transaction((id) => {
  const order = orders.markRefunded(id);
  db.prepare('DELETE FROM refund_attempts WHERE order_id = ?').run(id);
  return order;
}).immediate;

const startRefund = db.transaction((id, manual) => {
  const order = orders.get(id);
  if (!order) fail('订单不存在', 404);
  if (!['paid', 'making', 'ready', 'completed'].includes(order.status)) fail('该订单不可退款');
  const attempt = db.prepare(`SELECT state, created_at > datetime('now','localtime','-2 minutes') AS recent
    FROM refund_attempts WHERE order_id = ?`).get(id);
  if (attempt?.state === 'pending' && attempt.recent) fail('退款处理中，请稍后查看', 409);
  if (manual || order.pay_type === 'mock') return { completed: finishRefund(id) };
  if (attempt) fail('上次退款结果待核对。请在支付平台确认实际退款后，再登记为已退款。', 409);
  if (!config.epay.configured) fail('未配置易支付，请在原渠道退款后登记');
  db.prepare("INSERT INTO refund_attempts (order_id, state) VALUES (?, 'pending')").run(id);
  return { order };
}).immediate;

r.post('/orders/:id/refund', async (req, res) => {
  const id = toInt(req.params.id);
  const { completed, order } = startRefund(id, req.body?.manual === true);
  if (completed) return ok(res, orders.view(completed));
  let result;
  try {
    result = await epay.refund(order);
  } catch {
    // The payment provider may have received the request before the connection failed.
  }
  if (result?.ok) return ok(res, orders.view(finishRefund(id)));
  db.prepare("UPDATE refund_attempts SET state = 'uncertain' WHERE order_id = ?").run(id);
  fail('支付平台未确认退款结果。请到支付平台核对，确认实际退款后再登记。', 502);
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
  if (code && code.length > 80) fail('兑换码最多 80 个字符');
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
  const run = db.prepare(`UPDATE coupons SET name=?, type=?, value=?, max_off=?, min_amount=?, total=?, per_user=?, valid_days=?, start_at=?,
    end_at=?, claimable=?, code=?, description=?, active=? WHERE id = ?`).run(...f, toInt(req.params.id));
  if (!run.changes) fail('优惠券不存在或已被删除', 404);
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
/** 定向发券：按顾客 ID 或手机号发放；发给全部顾客必须显式传 all: true */
r.post('/coupons/:id/gift', (req, res) => {
  const id = toInt(req.params.id);
  const b = req.body || {};
  if (!db.prepare('SELECT id FROM coupons WHERE id = ?').get(id)) fail('优惠券不存在', 404);
  let userIds;
  const unknown = [];
  if (b.all === true) {
    userIds = db.prepare('SELECT id FROM users').all().map((u) => u.id);
  } else {
    const ids = new Set();
    for (const raw of Array.isArray(b.userIds) ? b.userIds : []) {
      const uid = toInt(raw);
      if (uid > 0 && db.prepare('SELECT id FROM users WHERE id = ?').get(uid)) ids.add(uid);
      else unknown.push(String(raw));
    }
    for (const raw of Array.isArray(b.phones) ? b.phones : []) {
      const user = db.prepare('SELECT id FROM users WHERE phone = ?').get(String(raw).trim());
      if (user) ids.add(user.id); else unknown.push(String(raw));
    }
    userIds = [...ids];
    if (!userIds.length) fail(unknown.length ? `没有找到这些顾客：${unknown.slice(0, 5).join('、')}` : '请填写顾客 ID 或手机号');
  }
  if (userIds.length > 5000) fail('单次最多发放 5000 位顾客');
  let success = 0;
  const errors = [];
  for (const uid of userIds) {
    try { coupons.grant(uid, id, 'gift', { ignoreLimit: true }); success++; } catch (e) { errors.push(e.message); }
  }
  ok(res, { success, failed: userIds.length - success, reason: errors[0] || '', unknown });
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
  const { changes } = db.prepare('UPDATE users SET role = ? WHERE id = ?').run(role, toInt(req.params.id));
  if (!changes) fail('顾客不存在', 404);
  ok(res, true);
});

/* ---------------- 营业时间 ---------------- */

r.get('/hours', (_req, res) => ok(res, shopHours.get()));
r.put('/hours', (req, res) => ok(res, shopHours.save(req.body)));
r.post('/hours/toggle', (req, res) => ok(res, shopHours.setManualMode(req.body?.mode)));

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
