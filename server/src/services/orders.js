const crypto = require('crypto');
const { db, settings, now } = require('../db');
const { fail, parseJSON } = require('../util');
const pricing = require('./pricing');
const coupons = require('./coupons');

const STATUS_TEXT = {
  pending: '待支付',
  paid: '已下单',
  making: '制作中',
  ready: '请取餐',
  completed: '已完成',
  cancelled: '已取消',
  refunded: '已退款',
};

function genOrderNo() {
  const t = now().replace(/[-: ]/g, '');
  return `${t}${crypto.randomInt(100000, 999999)}`;
}

function itemsOf(orderId) {
  return db.prepare('SELECT * FROM order_items WHERE order_id = ? ORDER BY id').all(orderId).map((i) => ({
    productId: i.product_id,
    name: i.name,
    image: i.image,
    spec: i.spec,
    unitPrice: i.unit_price,
    qty: i.qty,
  }));
}

function view(o, { withItems = true, withUser = false } = {}) {
  if (!o) return null;
  const out = {
    id: o.id,
    orderNo: o.order_no,
    status: o.status,
    statusText: STATUS_TEXT[o.status] || o.status,
    subtotal: o.subtotal,
    discount: o.discount,
    total: o.total,
    couponName: o.coupon_name,
    pickupNo: o.pickup_no,
    remark: o.remark,
    payType: o.pay_type,
    tradeNo: o.trade_no,
    cancelReason: o.cancel_reason,
    expireAt: o.expire_at,
    createdAt: o.created_at,
    paidAt: o.paid_at,
    makingAt: o.making_at,
    readyAt: o.ready_at,
    completedAt: o.completed_at,
    cancelledAt: o.cancelled_at,
    refundedAt: o.refunded_at,
  };
  if (withItems) {
    out.items = itemsOf(o.id);
    out.itemCount = out.items.reduce((s, i) => s + i.qty, 0);
  }
  if (withUser) {
    const u = db.prepare('SELECT id, nickname, phone FROM users WHERE id = ?').get(o.user_id);
    out.user = u || null;
  }
  return out;
}

function get(id) {
  return db.prepare('SELECT * FROM orders WHERE id = ?').get(id);
}
function getByNo(no) {
  return db.prepare('SELECT * FROM orders WHERE order_no = ?').get(no);
}

/** 结算预览：返回明细、可用券、自动选中最优券 */
function preview(userId, cart, userCouponId) {
  const { lines, subtotal } = pricing.quote(cart);
  const list = coupons.usableFor(userId, subtotal);
  let chosen = null;
  if (userCouponId === 0 || userCouponId === '0') chosen = null; // 用户主动不使用
  else if (userCouponId) chosen = list.find((c) => c.id === Number(userCouponId) && c.usable) || null;
  else chosen = list.find((c) => c.usable && c.discount > 0) || null;
  const discount = chosen ? chosen.discount : 0;
  const total = subtotal - discount;
  const couponId = chosen ? chosen.id : 0;
  const confirmed = [couponId, discount, total, lines.map(({ productId, name, qty, unitPrice, spec }) => [productId, name, qty, unitPrice, spec])];
  const quoteId = crypto.createHash('sha256').update(JSON.stringify(confirmed)).digest('hex');
  return { lines, subtotal, discount, total, coupons: list, couponId, quoteId };
}

function assertOpen() {
  if (!require('./hours').status().isOpen) fail('门店休息中，暂不接单', 409);
}

function create(userId, { cart, userCouponId, remark, requestId, quoteId }) {
  if (requestId !== undefined && (typeof requestId !== 'string' || !/^[a-zA-Z0-9_-]{16,80}$/.test(requestId))) {
    fail('订单提交编号无效');
  }
  return db.transaction(() => {
    if (requestId) {
      const existing = db.prepare('SELECT order_id FROM checkout_requests WHERE user_id = ? AND request_id = ?').get(userId, requestId);
      if (existing) return get(existing.order_id);
    }
    assertOpen();
    // userCouponId: undefined=自动选最优，0=不使用，其它=指定券
    const p = preview(userId, cart, userCouponId);
    if ((requestId || quoteId !== undefined) && quoteId !== p.quoteId) fail('价格、商品或优惠已更新，请重新核对', 409);
    if (userCouponId && Number(userCouponId) !== p.couponId) fail('所选优惠券不可用');
    if (p.total <= 0) fail('订单金额必须大于 0');
    const timeoutMin = Number(settings.get('order_timeout_min')) || 15;
    let couponName = '';
    if (p.couponId) {
      const r = db.prepare("UPDATE user_coupons SET status = 'locked' WHERE id = ? AND user_id = ? AND status = 'unused'")
        .run(p.couponId, userId);
      if (r.changes !== 1) fail('优惠券状态已变化，请重试');
      couponName = p.coupons.find((c) => c.id === p.couponId).name;
    }
    const orderNo = genOrderNo();
    const info = db.prepare(`INSERT INTO orders(order_no, user_id, subtotal, discount, total, user_coupon_id, coupon_name, remark, expire_at)
      VALUES (?,?,?,?,?,?,?,?,?)`).run(
      orderNo, userId, p.subtotal, p.discount, p.total, p.couponId || null, couponName,
      String(remark || '').slice(0, 100), now(timeoutMin * 60000),
    );
    const orderId = info.lastInsertRowid;
    const ins = db.prepare('INSERT INTO order_items(order_id, product_id, name, image, spec, unit_price, qty) VALUES (?,?,?,?,?,?,?)');
    for (const l of p.lines) ins.run(orderId, l.productId, l.name, l.image, l.spec, l.unitPrice, l.qty);
    if (p.couponId) db.prepare('UPDATE user_coupons SET order_id = ? WHERE id = ?').run(orderId, p.couponId);
    if (requestId) {
      db.prepare('INSERT INTO checkout_requests (user_id, request_id, order_id) VALUES (?, ?, ?)').run(userId, requestId, orderId);
    }
    return get(orderId);
  }).immediate();
}

function nextPickupNo() {
  const prefix = String(settings.get('pickup_prefix') || 'A').toUpperCase();
  const today = now().slice(0, 10);
  const rows = db.prepare(`SELECT pickup_no, substr(paid_at, 1, 10) AS paid_day FROM orders
    WHERE pickup_no IS NOT NULL AND (substr(paid_at, 1, 10) = ? OR status IN ('paid','making','ready'))`).all(today);
  let number = rows.filter((row) => row.paid_day === today).length + 1;
  const occupied = new Set(rows.map((row) => row.pickup_no.toUpperCase()));
  const format = () => `${prefix}${String(number).padStart(3, '0')}`;
  while (occupied.has(format())) number++;
  return format();
}

/**
 * 标记支付成功（幂等）。money 为平台回传金额（分），不一致时拒绝。
 * 超时已取消但实际付款的订单也会被恢复为已支付（钱已经收了，必须出餐或退款）。
 */
function markPaid(orderNo, { tradeNo = '', payType = '', money } = {}) {
  return db.transaction(() => {
    const o = getByNo(orderNo);
    if (!o) return { ok: false, reason: 'not_found' };
    if (money != null && money !== o.total) return { ok: false, reason: 'amount_mismatch' };
    if (!['pending', 'cancelled'].includes(o.status)) return { ok: true, order: o, already: true };
    const t = now();
    db.prepare(`UPDATE orders SET status = 'paid', paid_at = ?, trade_no = ?, pay_type = COALESCE(NULLIF(?, ''), pay_type),
      pickup_no = ?, cancel_reason = '', cancelled_at = NULL WHERE id = ?`)
      .run(t, tradeNo, payType, nextPickupNo(), o.id);
    if (o.user_coupon_id) {
      // 已关闭的订单可能晚到账。不可覆盖后来订单已锁定或用掉的同一张券。
      db.prepare(`UPDATE user_coupons SET status = 'used', used_at = ?, order_id = ?
        WHERE id = ? AND ((status = 'locked' AND order_id = ?) OR (status = 'unused' AND order_id IS NULL))`)
        .run(t, o.id, o.user_coupon_id, o.id);
    }
    for (const it of db.prepare('SELECT product_id, qty FROM order_items WHERE order_id = ?').all(o.id)) {
      db.prepare('UPDATE products SET sold = sold + ? WHERE id = ?').run(it.qty, it.product_id);
    }
    return { ok: true, order: get(o.id) };
  })();
}

function releaseCoupon(o) {
  if (o.user_coupon_id) {
    db.prepare("UPDATE user_coupons SET status = 'unused', order_id = NULL WHERE id = ? AND status = 'locked'").run(o.user_coupon_id);
  }
}

function cancel(orderId, reason = '用户取消') {
  return db.transaction(() => {
    const o = get(orderId);
    if (!o) fail('订单不存在', 404);
    if (o.status !== 'pending') fail('当前订单状态不可取消');
    db.prepare("UPDATE orders SET status = 'cancelled', cancel_reason = ?, cancelled_at = ? WHERE id = ?").run(reason, now(), o.id);
    releaseCoupon(o);
    return get(o.id);
  })();
}

/** 关闭超时未支付订单 */
function sweepExpired() {
  const rows = db.prepare("SELECT id FROM orders WHERE status = 'pending' AND expire_at < ?").all(now());
  for (const r of rows) {
    try { cancel(r.id, '超时未支付，已自动取消'); } catch { /* ignore */ }
  }
  return rows.length;
}

const FLOW = { paid: 'making', making: 'ready', ready: 'completed' };
const TIME_COL = { making: 'making_at', ready: 'ready_at', completed: 'completed_at' };

/** 店员推进状态：paid → making → ready → completed */
function advance(orderId, to) {
  const o = get(orderId);
  if (!o) fail('订单不存在', 404);
  const expected = FLOW[o.status];
  if (!expected) fail('该订单无法继续操作');
  const target = to || expected;
  // 允许跳步（如直接从已下单标记为请取餐），但不能回退
  const order = ['paid', 'making', 'ready', 'completed'];
  if (order.indexOf(target) <= order.indexOf(o.status)) fail('状态不能回退');
  const t = now();
  const sets = ['status = ?'];
  const args = [target];
  for (const s of order.slice(order.indexOf(o.status) + 1, order.indexOf(target) + 1)) {
    sets.push(`${TIME_COL[s]} = COALESCE(${TIME_COL[s]}, ?)`);
    args.push(t);
  }
  const changed = db.prepare(`UPDATE orders SET ${sets.join(', ')} WHERE id = ? AND status = ?`).run(...args, o.id, o.status);
  if (changed.changes !== 1) fail('订单状态已变化，请刷新', 409);
  if (target === 'ready') {
    // The order is committed. A notification failure must never undo or block pickup.
    require('./pickup-notifications').sendReady(o.id).catch(() => console.error(`[pickup] 订单 ${o.id} 提醒结果未确认`));
  }
  return get(o.id);
}

function markRefunded(orderId) {
  const t = now();
  db.prepare("UPDATE orders SET status = 'refunded', refunded_at = ? WHERE id = ?").run(t, orderId);
  return get(orderId);
}

function listForUser(userId, { tab = 'all', page = 1, size = 10 } = {}) {
  const where = ['user_id = ?'];
  const args = [userId];
  if (tab === 'active') where.push("status IN ('pending','paid','making','ready')");
  else if (tab === 'done') where.push("status IN ('completed','cancelled','refunded')");
  const rows = db.prepare(`SELECT * FROM orders WHERE ${where.join(' AND ')} ORDER BY id DESC LIMIT ? OFFSET ?`)
    .all(...args, size, (page - 1) * size);
  return rows.map((o) => view(o));
}

/** 当前取餐队列中排在该订单前面的单数 */
function queueAhead(o) {
  if (!['paid', 'making'].includes(o.status)) return 0;
  const { n } = db.prepare("SELECT COUNT(*) n FROM orders WHERE status IN ('paid','making') AND paid_at < ?").get(o.paid_at);
  return n;
}

module.exports = {
  STATUS_TEXT, view, get, getByNo, preview, create, markPaid, cancel, sweepExpired, advance, markRefunded,
  listForUser, queueAhead, parseJSON,
};
