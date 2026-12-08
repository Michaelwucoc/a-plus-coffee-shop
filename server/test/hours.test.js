const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { once } = require('node:events');
const { after, test } = require('node:test');

// Always exercise the real SQLite migration against an isolated database.
const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'aplus-hours-'));
process.env.CAFE_DATA_DIR = tempDir;
process.env.CAFE_UPLOAD_DIR = path.join(tempDir, 'uploads');
process.env.NODE_ENV = 'test';
process.env.TZ = 'America/Los_Angeles';
const { db, settings } = require('../src/db');
const hours = require('../src/services/hours');
after(() => {
  db.close();
  fs.rmSync(tempDir, { recursive: true, force: true });
});

const at = (str) => Date.parse(str);
const monday = at('2026-11-23T08:00:00+08:00');
const range = (start, end) => ({ start, end });
const week = (byDay = {}) => Array.from({ length: 7 }, (_, i) => {
  const day = i + 1;
  return { day, enabled: Boolean(byDay[day]), ranges: byDay[day] || [] };
});

function resetSchedule() {
  db.prepare('DELETE FROM shop_hours WHERE id = 1').run();
}

test('old databases retain their switch and reading/toggling does not install a schedule', () => {
  resetSchedule();
  assert.equal(hours.status(monday).reason, 'legacy_open');
  settings.set('is_open', '0');
  assert.deepEqual(hours.get(monday), {
    mode: 'paused', days: week(), revision: hours.get(monday).revision,
    status: { isOpen: false, reason: 'legacy_closed', nextOpenAt: null, nextChangeAt: null },
  });
  assert.equal(hours.setManualMode('open', monday).isOpen, true);
  assert.equal(settings.get('is_open'), '1');
  assert.equal(hours.setManualMode('paused', monday).schedule.mode, 'paused');
  assert.equal(settings.get('is_open'), '0');
  assert.equal(db.prepare('SELECT COUNT(*) n FROM shop_hours').get().n, 0);
});

test('Shanghai hours start inclusively and close exclusively with real gaps', () => {
  const days = week({ 1: [range('13:00', '18:00'), range('08:00', '12:00')] });
  const saved = hours.save({ mode: 'auto', days: days.reverse() }, monday);
  assert.equal(saved.mode, 'auto');
  assert.deepEqual(saved.days[0].ranges, [range('08:00', '12:00'), range('13:00', '18:00')]);
  assert.equal(hours.status(monday - 1).isOpen, false);
  assert.deepEqual(hours.status(monday), {
    isOpen: true, reason: 'scheduled_open',
    nextOpenAt: '2026-11-23T13:00:00+08:00', nextChangeAt: '2026-11-23T12:00:00+08:00',
  });
  const noon = at('2026-11-23T12:00:00+08:00');
  assert.equal(hours.status(noon - 1).isOpen, true);
  assert.deepEqual(hours.status(noon), {
    isOpen: false, reason: 'scheduled_closed',
    nextOpenAt: '2026-11-23T13:00:00+08:00', nextChangeAt: '2026-11-23T13:00:00+08:00',
  });
  assert.equal(hours.status(at('2026-11-23T18:00:00+08:00')).nextOpenAt, '2026-11-30T08:00:00+08:00');
  assert.deepEqual(hours.shopStatus(monday).todayHours, saved.days[0]);
  assert.deepEqual(hours.shopStatus(at('2026-11-24T08:00:00+08:00')).todayHours, saved.days[1]);
});

test('touching intervals continue across both midnight and the Sunday-to-Monday seam', () => {
  const days = week({
    7: [range('22:00', '24:00')],
    1: [range('00:00', '02:00'), range('02:00', '03:00'), range('22:00', '24:00')],
    2: [range('00:00', '03:00')],
  });
  hours.save({ mode: 'auto', days });
  const sunday = at('2026-11-22T23:59:59+08:00');
  const midnight = at('2026-11-23T00:00:00+08:00');
  for (const timestamp of [sunday, midnight, at('2026-11-23T02:00:00+08:00')]) {
    const status = hours.status(timestamp);
    assert.equal(status.isOpen, true);
    assert.equal(status.nextChangeAt, '2026-11-23T03:00:00+08:00');
    assert.equal(status.nextOpenAt, '2026-11-23T22:00:00+08:00');
  }
  assert.equal(hours.status(at('2026-11-24T00:00:00+08:00')).nextChangeAt, '2026-11-24T03:00:00+08:00');
});

test('a week with no effective transitions has null transition fields', () => {
  const full = week().map((day) => ({ ...day, enabled: true, ranges: [range('00:00', '24:00')] }));
  hours.save({ mode: 'auto', days: full });
  assert.deepEqual(hours.status(monday), { isOpen: true, reason: 'scheduled_open', nextOpenAt: null, nextChangeAt: null });
  hours.save({ mode: 'auto', days: full.map((d) => ({ ...d, enabled: false })) });
  assert.deepEqual(hours.status(monday), { isOpen: false, reason: 'scheduled_closed', nextOpenAt: null, nextChangeAt: null });
  assert.deepEqual(hours.shopStatus(monday).todayHours.ranges, []);
  assert.deepEqual(hours.get(monday).days[0].ranges, [range('00:00', '24:00')]);
});

test('invalid changes keep all seven saved days and mode intact', () => {
  const days = week({ 1: [range('08:00', '12:00')] });
  const saved = hours.save({ mode: 'auto', days }, monday);
  const invalid = [
    [{ mode: 'unknown', days }, /营业模式/],
    [{ mode: 'paused', days: days.slice(1) }, /完整排班/],
    [{ mode: 'paused', days: [...days.slice(0, 6), days[0]] }, /1 至 7/],
    [{ mode: 'open', days: [{ ...days[0], day: 0 }, ...days.slice(1)] }, /1 至 7/],
    [{ mode: 'open', days: [{ ...days[0], enabled: 'false' }, ...days.slice(1)] }, /格式/],
    [{ mode: 'open', days: week({ 1: [] }) }, /至少一个营业时段/],
    [{ mode: 'open', days: week({ 1: [range('24:00', '24:00')] }) }, /24:00 仅可作为结束时间/],
    [{ mode: 'open', days: week({ 1: [range('08:00', '24:30')] }) }, /HH:mm/],
    [{ mode: 'open', days: week({ 1: [range('9:00', '12:00')] }) }, /HH:mm/],
    [{ mode: 'open', days: week({ 1: [range('08:00', '08:00')] }) }, /晚于开始时间/],
    [{ mode: 'open', days: week({ 1: [range('22:00', '02:00')] }) }, /跨午夜请拆为/],
    [{ mode: 'open', days: week({ 1: [range('08:00', '12:00'), range('11:59', '14:00')] }) }, /不能重叠/],
  ];
  for (const [payload, message] of invalid) {
    assert.throws(() => hours.save(payload, monday), (err) => err.status === 400 && message.test(err.message));
    assert.deepEqual(hours.get(monday), saved);
  }
});

test('explicit overrides preserve the hours across automatic transitions', () => {
  const days = week({ 1: [range('08:00', '12:00')] });
  hours.save({ mode: 'auto', days }, monday);
  const paused = hours.setManualMode('paused', monday + 4 * 3600000);
  assert.deepEqual(paused, {
    isOpen: false,
    schedule: { mode: 'paused', reason: 'paused', nextOpenAt: null, nextChangeAt: null },
    todayHours: days[0],
  });
  const forced = hours.setManualMode('open', monday);
  assert.deepEqual(forced, {
    isOpen: true,
    schedule: { mode: 'open', reason: 'manual_open', nextOpenAt: null, nextChangeAt: null },
    todayHours: days[0],
  });
  assert.deepEqual(hours.get(monday).days, days);
  assert.equal(settings.get('is_open'), '0');
  const beforeOpen = monday - 60000;
  hours.save({ mode: 'auto', days }, beforeOpen);
  assert.equal(hours.status(beforeOpen).isOpen, false);
  assert.equal(hours.setManualMode('open', beforeOpen).schedule.mode, 'open');
  assert.deepEqual(hours.get(beforeOpen).days, days);
});

test('public and admin routes report the same status and orders honor the schedule', async (t) => {
  const express = require('express');
  const { signToken } = require('../src/auth');
  const config = require('../src/config');
  const { allowMockPay, epay: { configured } } = config;
  config.epay.configured = false;
  config.allowMockPay = false;
  t.after(() => {
    config.epay.configured = configured;
    config.allowMockPay = allowMockPay;
  });
  const staffId = db.prepare("INSERT INTO users(openid, role) VALUES ('hours-test-staff', 'staff')").run().lastInsertRowid;
  const categoryId = db.prepare("INSERT INTO categories(name) VALUES ('测试分类')").run().lastInsertRowid;
  const productId = db.prepare("INSERT INTO products(category_id, name, price) VALUES (?, '测试商品', 1800)").run(categoryId).lastInsertRowid;
  const adminToken = signToken({ kind: 'admin', aid: 1 });
  const staffToken = signToken({ kind: 'user', uid: staffId });
  const app = express();
  app.use(express.json());
  app.use('/api/admin', require('../src/routes/admin'));
  app.use('/api', require('../src/routes/app'));
  app.use((err, _req, res, _next) => res.status(err.status || 500).json({ message: err.message }));
  const server = app.listen(0, '127.0.0.1');
  t.after(() => new Promise((resolve, reject) => server.close((err) => err ? reject(err) : resolve())));
  await once(server, 'listening');

  async function request(route, { method = 'GET', token, body } = {}) {
    const headers = { Connection: 'close' };
    if (token) headers.Authorization = `Bearer ${token}`;
    if (body) headers['Content-Type'] = 'application/json';
    const response = await fetch(`http://127.0.0.1:${server.address().port}/api${route}`, {
      method, headers, body: body && JSON.stringify(body),
    });
    return { status: response.status, ...await response.json() };
  }

  const shut = await request('/admin/hours', { method: 'PUT', token: adminToken, body: { mode: 'auto', days: week() } });
  assert.equal(shut.status, 200);
  assert.equal(shut.data.status.reason, 'scheduled_closed');
  assert.deepEqual((await request('/admin/hours', { token: adminToken })).data, shut.data);
  assert.equal((await request('/admin/hours')).status, 401);
  const closedShop = (await request('/shop')).data;
  const dashboard = (await request('/admin/dashboard', { token: adminToken })).data;
  assert.equal(closedShop.isOpen, false);
  assert.equal(closedShop.businessHours, '今日休息');
  assert.deepEqual(closedShop.payTypes, []);
  assert.deepEqual(dashboard.schedule, closedShop.schedule);
  const order = { method: 'POST', token: staffToken, body: { cart: [{ productId, qty: 1 }] } };
  assert.equal((await request('/orders', order)).status, 409);
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM orders').get().n, 0);

  const full = week().map((day) => ({ ...day, enabled: true, ranges: [range('00:00', '24:00')] }));
  await request('/admin/hours', { method: 'PUT', token: adminToken, body: { mode: 'auto', days: full } });
  const openShop = (await request('/shop')).data;
  assert.equal(openShop.isOpen, true);
  assert.equal(openShop.businessHours, '00:00–24:00');
  assert.deepEqual(openShop.todayHours.ranges, full[0].ranges);
  assert.equal((await request('/orders', order)).status, 200);
  const paused = await request('/staff/toggle-open', { method: 'POST', token: staffToken, body: { mode: 'paused' } });
  assert.equal(paused.data.schedule.mode, 'paused');
  assert.equal((await request('/orders', order)).status, 409);
  const forced = await request('/admin/hours/toggle', { method: 'POST', token: adminToken, body: { mode: 'open' } });
  assert.equal(forced.data.schedule.mode, 'open');
  assert.equal((await request('/orders', order)).status, 200);
  assert.deepEqual((await request('/admin/hours', { token: adminToken })).data.days, full);

  const quote = (await request('/checkout/preview', { ...order })).data;
  const submission = { ...order, body: { ...order.body, quoteId: quote.quoteId, requestId: 'checkout-test-2026-1' } };
  db.prepare('UPDATE products SET price = 1900 WHERE id = ?').run(productId);
  assert.equal((await request('/orders', submission)).status, 409);
  db.prepare('UPDATE products SET price = 1800 WHERE id = ?').run(productId);
  const submitted = await request('/orders', submission);
  assert.equal(submitted.status, 200);
  await request('/admin/hours/toggle', { method: 'POST', token: adminToken, body: { mode: 'paused' } });
  assert.equal((await request('/orders', submission)).data.id, submitted.data.id);
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM checkout_requests').get().n, 1);

  const verify = { method: 'POST', token: staffToken, body: { pickupNo: 'A001' } };
  db.prepare("UPDATE orders SET pickup_no = 'a001', status = 'making' WHERE id = ?").run(submitted.data.id);
  assert.equal((await request('/staff/verify', verify)).status, 409);
  const customerId = db.prepare("INSERT INTO users(openid) VALUES ('test-ordinary-customer')").run().lastInsertRowid;
  const customer = signToken({ kind: 'user', uid: customerId });
  assert.equal((await request('/staff/orders', { token: customer })).status, 403);
  assert.equal((await request('/staff/verify', { ...verify, token: customer })).status, 403);
  db.prepare("UPDATE orders SET pickup_no = 'a001', status = 'ready', paid_at = '2000-01-01 23:59:00' WHERE id = ?").run(submitted.data.id);
  assert.deepEqual((await request('/board')).data.ready, ['a001']);
  const verified = await request('/staff/verify', { method: 'POST', token: staffToken, body: { pickupNo: 'A001' } });
  assert.equal(verified.data.status, 'completed');
});
