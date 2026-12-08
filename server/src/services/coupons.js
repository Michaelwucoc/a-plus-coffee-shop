const { db, now } = require('../db');
const { fail } = require('../util');

function publicCoupon(c) {
  return {
    id: c.id,
    name: c.name,
    type: c.type,
    value: c.value,
    maxOff: c.max_off,
    minAmount: c.min_amount,
    total: c.total,
    issued: c.issued,
    perUser: c.per_user,
    validDays: c.valid_days,
    startAt: c.start_at,
    endAt: c.end_at,
    claimable: Boolean(c.claimable),
    code: c.code,
    description: c.description,
    active: Boolean(c.active),
  };
}

function userCouponView(row) {
  return {
    id: row.id,
    couponId: row.coupon_id,
    status: row.status,
    expiresAt: row.expires_at,
    usedAt: row.used_at,
    expired: row.status === 'unused' && row.expires_at < now(),
    name: row.name,
    type: row.type,
    value: row.value,
    maxOff: row.max_off,
    minAmount: row.min_amount,
    description: row.description,
  };
}

/** 计算优惠金额（分），保证实付不小于 0 */
function discountOf(coupon, subtotal) {
  if (subtotal < coupon.min_amount) return 0;
  let off;
  if (coupon.type === 'discount') {
    off = Math.round((subtotal * (100 - coupon.value)) / 100);
    if (coupon.max_off > 0) off = Math.min(off, coupon.max_off);
  } else {
    off = coupon.value;
  }
  return Math.max(0, Math.min(off, subtotal));
}

const UC_JOIN = `SELECT uc.*, c.name, c.type, c.value, c.max_off, c.min_amount, c.description
  FROM user_coupons uc JOIN coupons c ON c.id = uc.coupon_id`;

function listUserCoupons(userId) {
  return db.prepare(`${UC_JOIN} WHERE uc.user_id = ? ORDER BY uc.id DESC`).all(userId).map(userCouponView);
}

/** 结算页可选券，按优惠金额从大到小 */
function usableFor(userId, subtotal) {
  const rows = db.prepare(`${UC_JOIN} WHERE uc.user_id = ? AND uc.status = 'unused' AND uc.expires_at >= ?`)
    .all(userId, now());
  return rows
    .map((r) => ({ ...userCouponView(r), discount: discountOf(r, subtotal), usable: subtotal >= r.min_amount }))
    .sort((a, b) => (b.usable - a.usable) || (b.discount - a.discount));
}

function expiryFor(coupon) {
  const days = coupon.valid_days > 0 ? coupon.valid_days : 3650;
  let exp = now(days * 86400000);
  if (coupon.end_at && coupon.end_at < exp) exp = coupon.end_at;
  return exp;
}

/** 发券（领取 / 兑换码 / 后台赠送 / 新人券）。返回 user_coupon id */
function grant(userId, couponId, source = 'claim', { ignoreLimit = false } = {}) {
  return db.transaction(() => {
    const c = db.prepare('SELECT * FROM coupons WHERE id = ?').get(couponId);
    if (!c || !c.active || (source === 'claim' && !c.claimable)) fail('优惠券不可领取');
    const t = now();
    if (c.start_at && c.start_at > t) fail('活动尚未开始');
    if (c.end_at && c.end_at < t) fail('优惠券已过期');
    if (c.total > 0 && c.issued >= c.total) fail('优惠券已经被领完啦');
    if (!ignoreLimit && c.per_user > 0) {
      const { n } = db.prepare('SELECT COUNT(*) n FROM user_coupons WHERE user_id = ? AND coupon_id = ?').get(userId, couponId);
      if (n >= c.per_user) fail('已经领过这张券了');
    }
    db.prepare('UPDATE coupons SET issued = issued + 1 WHERE id = ?').run(couponId);
    const r = db.prepare('INSERT INTO user_coupons(user_id, coupon_id, expires_at, source) VALUES (?,?,?,?)')
      .run(userId, couponId, expiryFor(c), source);
    return r.lastInsertRowid;
  })();
}

function claimCenter(userId) {
  const t = now();
  const rows = db.prepare(`SELECT c.*, (SELECT COUNT(*) FROM user_coupons uc WHERE uc.coupon_id = c.id AND uc.user_id = ?) AS mine
    FROM coupons c WHERE c.active = 1 AND c.claimable = 1
      AND (c.start_at IS NULL OR c.start_at <= ?) AND (c.end_at IS NULL OR c.end_at >= ?)
    ORDER BY c.id DESC`).all(userId, t, t);
  return rows.map((c) => ({
    ...publicCoupon({ ...c, code: undefined }),
    claimed: c.mine,
    canClaim: (c.per_user === 0 || c.mine < c.per_user) && (c.total === 0 || c.issued < c.total),
    soldOut: c.total > 0 && c.issued >= c.total,
  }));
}

function redeemCode(userId, code) {
  const c = db.prepare('SELECT id FROM coupons WHERE code = ? COLLATE NOCASE AND code != \'\'').get(String(code || '').trim());
  if (!c) fail('兑换码无效');
  return grant(userId, c.id, 'code');
}

module.exports = { publicCoupon, userCouponView, discountOf, listUserCoupons, usableFor, grant, claimCenter, redeemCode, UC_JOIN };
