const { after, before, test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { once } = require('node:events');
const express = require('express');

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'aplus-admin-'));
require('dotenv').config = () => ({});
Object.assign(process.env, { NODE_ENV: 'test', JWT_SECRET: 'test-only', CAFE_DATA_DIR: dir });
const { db } = require('../src/db');
const { signToken } = require('../src/auth');

let server;
let base;
const auth = { authorization: `Bearer ${signToken({ kind: 'admin', aid: 1, username: 'test' })}` };
const user = (openid, phone = null) => Number(db.prepare('INSERT INTO users(openid, phone, nickname) VALUES (?, ?, ?)').run(openid, phone, openid).lastInsertRowid);
let sequence = 0;
function order(uid, status, createdAt, total = 1800, remark = '') {
  const id = Number(db.prepare(`INSERT INTO orders(user_id, order_no, status, subtotal, total, pickup_no, created_at, paid_at, remark)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(uid, `T${++sequence}`, status, total, total, `A${String(sequence).padStart(3, '0')}`,
    createdAt, status === 'pending' ? null : createdAt, remark).lastInsertRowid);
  db.prepare('INSERT INTO order_items(order_id, product_id, name, spec, unit_price, qty) VALUES (?, 1, ?, ?, ?, 1)').run(id, '普通拿铁', '冰', total);
  return id;
}
async function call(route, options = {}) {
  const res = await fetch(base + route, { ...options, headers: { ...auth, 'content-type': 'application/json', ...options.headers } });
  const text = await res.text();
  return { status: res.status, headers: res.headers, text, body: text.startsWith('{') ? JSON.parse(text) : null };
}

const alice = user('alice', '13800000001');
const bob = user('bob');
order(alice, 'completed', '2026-11-01 09:00:00', 1800, '=SUM(A1)');
order(alice, 'cancelled', '2026-11-02 09:00:00', 900);
order(bob, 'paid', '2026-11-03 10:00:00', 2400);

before(async () => {
  const app = express();
  app.use(express.json(), require('../src/routes/admin'));
  app.use((err, _req, res, _next) => res.status(err.status || 500).json({ code: 1, message: err.message }));
  server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  base = `http://127.0.0.1:${server.address().port}`;
});
after(() => { server?.close(); db.close(); fs.rmSync(dir, { force: true, recursive: true }); });

test('order list filters by inclusive date range and totals only paid orders', async () => {
  const { body } = await call('/orders?from=2026-11-01&to=2026-11-02');
  assert.equal(body.data.total, 2);
  assert.deepEqual(body.data.paid, { orders: 1, revenue: 1800, discount: 0 });
  const all = await call('/orders');
  assert.deepEqual(all.body.data.paid, { orders: 2, revenue: 4200, discount: 0 });
  const legacy = await call('/orders?date=2026-11-03');
  assert.equal(legacy.body.data.total, 1);
  const reversed = await call('/orders?from=2026-11-03&to=2026-11-01');
  assert.equal(reversed.status, 400);
});

test('CSV export is UTF-8 with BOM, respects filters and neutralizes formulas', async () => {
  const res = await call('/orders/export?from=2026-11-01&to=2026-11-01');
  assert.equal(res.status, 200);
  assert.match(res.headers.get('content-type'), /text\/csv/);
  assert.match(res.headers.get('content-disposition'), /attachment; filename="orders-\d{4}-\d{2}-\d{2}\.csv"/);
  const lines = res.text.replace(/^﻿/, '').trim().split('\r\n');
  assert.equal(lines.length, 2);
  assert.match(lines[0], /^订单号,取餐号,状态/);
  assert.match(lines[1], /普通拿铁\(冰\)×1/);
  assert.match(lines[1], /,18\.00,0\.00,18\.00,/);
  assert.match(lines[1], /,'=SUM\(A1\),/);
});

test('coupon gifts need explicit recipients and report unknown ones', async () => {
  const couponId = Number(db.prepare("INSERT INTO coupons(name, type, value, per_user) VALUES ('测试券', 'cash', 300, 1)").run().lastInsertRowid);
  const empty = await call(`/coupons/${couponId}/gift`, { method: 'POST', body: JSON.stringify({ userIds: [] }) });
  assert.equal(empty.status, 400);
  assert.equal(db.prepare('SELECT COUNT(*) n FROM user_coupons WHERE coupon_id = ?').get(couponId).n, 0);

  const some = await call(`/coupons/${couponId}/gift`, { method: 'POST', body: JSON.stringify({ userIds: [bob, 9999], phones: ['13800000001', '13999999999'] }) });
  assert.equal(some.status, 200);
  assert.equal(some.body.data.success, 2);
  assert.deepEqual(some.body.data.unknown, ['9999', '13999999999']);

  const everyone = await call(`/coupons/${couponId}/gift`, { method: 'POST', body: JSON.stringify({ all: true }) });
  assert.equal(everyone.body.data.success, 2);
  assert.equal(db.prepare('SELECT COUNT(*) n FROM user_coupons WHERE coupon_id = ?').get(couponId).n, 4);
});

test('editing a missing product or category returns 404', async () => {
  const category = await call('/categories/9999', { method: 'PUT', body: JSON.stringify({ name: '不存在' }) });
  assert.equal(category.status, 404);
  const status = await call('/products/9999/status', { method: 'PATCH', body: JSON.stringify({ status: 'off' }) });
  assert.equal(status.status, 404);
});

test('products can be featured, quick-edited and reordered', async () => {
  const cat = (await call('/categories', { method: 'POST', body: JSON.stringify({ name: '测试分类' }) })).body.data.id;
  const make = async (name, featured) => (await call('/products', { method: 'POST', body: JSON.stringify({ categoryId: cat, name, price: 1200, featured }) })).body.data.id;
  const a = await make('甲', true);
  const b = await make('乙', false);
  const list = async () => (await call('/products?categoryId=' + cat)).body.data;
  assert.deepEqual((await list()).map((p) => [p.name, p.featured]), [['甲', true], ['乙', false]]);

  const quick = await call('/products/' + b, { method: 'PATCH', body: JSON.stringify({ price: 1550, featured: true, status: 'soldout' }) });
  assert.equal(quick.status, 200);
  assert.deepEqual([quick.body.data.price, quick.body.data.featured, quick.body.data.status], [1550, true, 'soldout']);
  assert.equal((await call('/products/' + b, { method: 'PATCH', body: JSON.stringify({ price: 0 }) })).status, 400);
  assert.equal((await call('/products/' + b, { method: 'PATCH', body: JSON.stringify({}) })).status, 400);
  assert.equal((await call('/products/9999', { method: 'PATCH', body: JSON.stringify({ featured: true }) })).status, 404);

  assert.equal((await call('/products/reorder', { method: 'POST', body: JSON.stringify({ ids: [b, a] }) })).status, 200);
  assert.deepEqual((await list()).map((p) => p.name), ['乙', '甲']);
});

test('dashboard returns 30 days of trend, payment mix and buyer counts', async () => {
  const { status, body } = await call('/dashboard');
  assert.equal(status, 200);
  assert.equal(body.data.days.length, 30);
  assert.ok(Array.isArray(body.data.payMix));
  assert.equal(typeof body.data.customers.buyers, 'number');
  assert.equal(typeof body.data.customers.newBuyers, 'number');
});
