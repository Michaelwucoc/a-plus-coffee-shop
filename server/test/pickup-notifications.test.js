const { after, test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const vm = require('node:vm');
const { once } = require('node:events');
const express = require('express');

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'aplus-pickup-'));
const templateId = 'test_template';
// The test supplies its entire WeChat configuration. Do not load deployment credentials.
require('dotenv').config = () => ({});
Object.assign(process.env, { NODE_ENV: 'test', JWT_SECRET: 'test-only', CAFE_DATA_DIR: dir, WX_APPID: 'test-app', WX_SECRET: 'test-secret',
  WX_PICKUP_TEMPLATE_ID: templateId, WX_PICKUP_FIELDS: '{"character_string1":"pickupNo","time2":"readyAt","thing3":"notice"}', WX_PICKUP_MINIPROGRAM_STATE: 'trial' });
const { db } = require('../src/db');
const service = require('../src/services/pickup-notifications');
const orders = require('../src/services/orders');
const { signToken } = require('../src/auth');
const localFetch = global.fetch;
let send, getToken;
let sends = [];
// No fall-through to the network, even for an unexpected endpoint.
global.fetch = async (input, init) => {
  const url = new URL(input);
  assert.equal(url.origin, 'https://api.weixin.qq.com');
  if (url.pathname === '/cgi-bin/stable_token') return getToken ? getToken() : Response.json({ access_token: 'test-token', expires_in: 7200 });
  assert.equal(url.pathname, '/cgi-bin/message/subscribe/send');
  assert.equal(url.searchParams.get('access_token'), 'test-token');
  assert.equal(init.method, 'POST');
  sends.push(JSON.parse(init.body));
  return send ? send() : Response.json({ errcode: 0 });
};
after(() => { global.fetch = localFetch; db.close(); fs.rmSync(dir, { force: true, recursive: true }); });
const user = (openid) => Number(db.prepare('INSERT INTO users(openid) VALUES (?)').run(openid).lastInsertRowid);
const owner = user('test-recipient');
const stranger = user('another-recipient');
let sequence = 0;
function order(status = 'paid', uid = owner, type = 'wxpay') {
  return Number(db.prepare(`INSERT INTO orders(user_id, order_no, status, subtotal, total, pickup_no, paid_at, pay_type)
    VALUES (?, ?, ?, 100, 100, 'A010', '2026-10-15 12:00:00', ?)`).run(uid, `test-${++sequence}`, status, type).lastInsertRowid);
}
const accept = { templateId, decision: 'accept' };
const state = (id) => db.prepare('SELECT state, result_code FROM pickup_notifications WHERE order_id = ?').get(id);
const tick = () => new Promise((resolve) => setImmediate(resolve));

test('authenticated routes bind only the owner and the configured accepted template', async (t) => {
  const id = order();
  const app = express();
  app.use(express.json(), require('../src/routes/app'));
  app.use((err, req, res, next) => res.status(err.status || 500).json({ message: err.message }));
  const server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => new Promise((resolve) => server.close(resolve)));
  const url = `http://127.0.0.1:${server.address().port}/orders/${id}`;
  function call(uid, body) {
    const headers = { 'content-type': 'application/json' };
    if (uid) headers.authorization = `Bearer ${signToken({ kind: 'user', uid })}`;
    return localFetch(url + (body ? '/pickup-subscription' : ''), { method: body ? 'POST' : 'GET', headers, body: JSON.stringify(body) });
  }
  assert.deepEqual((await (await call(owner)).json()).data.pickupNotification, { state: 'available', templateId });
  assert.equal((await call(null, accept)).status, 401);
  assert.equal((await call(stranger, accept)).status, 404);
  assert.equal((await call(owner, { templateId, decision: 'reject' })).status, 400);
  assert.equal((await call(owner, { ...accept, templateId: 'old' })).status, 400);
  assert.equal(state(id), undefined);
  const replies = await Promise.all([call(owner, { ...accept, touser: 'other', userId: stranger }), call(owner, accept)]);
  assert.ok(replies.every((r) => r.status === 200));
  assert.deepEqual((await (await call(owner)).json()).data.pickupNotification, { state: 'bound' });
  assert.equal(db.prepare('SELECT openid FROM pickup_notifications WHERE order_id = ?').get(id).openid, 'test-recipient');
  assert.equal(sends.length, 0);
});

test('invalid orders, refund locks, stale or missing configuration cannot bind', () => {
  const ids = ['pending','ready','completed','cancelled','refunded'].map((status) => order(status));
  ids.push(order('making', owner, 'mock'), order('paid', user('dev_test-device')));
  const unpaid = order();
  db.prepare('UPDATE orders SET paid_at = NULL WHERE id = ?').run(unpaid);
  ids.push(unpaid);
  const locked = order();
  db.prepare("INSERT INTO refund_attempts(order_id, state) VALUES (?, 'uncertain')").run(locked);
  ids.push(locked);
  for (const id of ids) assert.throws(() => service.bind(id, orders.get(id).user_id, accept), { status: 409 });
  const id = order();
  const fields = process.env.WX_PICKUP_FIELDS;
  try {
    for (const invalid of ['', '{', '{"thing1":"__proto__"}']) {
      process.env.WX_PICKUP_FIELDS = invalid;
      assert.throws(() => service.bind(id, owner, accept), { status: 503 });
      assert.equal(service.describe(orders.get(id), { id: owner, openid: 'test-recipient' }).state, 'unavailable');
    }
  } finally { process.env.WX_PICKUP_FIELDS = fields; }
});

test('only ready sends, concurrent consumers cannot reuse the grant, payload is server-owned', async () => {
  const id = order();
  service.bind(id, owner, accept);
  orders.advance(id, 'making');
  assert.equal(state(id).state, 'bound');
  let reply;
  send = () => new Promise((resolve) => { reply = resolve; });
  assert.equal(orders.advance(id, 'ready').status, 'ready');
  await Promise.all([service.sendReady(id), service.sendReady(id)]);
  await tick();
  assert.equal(state(id).state, 'sending');
  assert.equal(sends.length, 1);
  assert.deepEqual(sends[0], { touser: 'test-recipient', template_id: templateId, miniprogram_state: 'trial',
    page: `pages/order-detail/order-detail?id=${id}`, data: { character_string1: { value: 'A010' },
      time2: { value: orders.get(id).ready_at.slice(0, 16) }, thing3: { value: '已出餐，请凭取餐号到店领取' } } });
  reply(Response.json({ errcode: 0 }));
  await tick();
  assert.deepEqual(state(id), { state: 'accepted', result_code: '0' });
  await service.sendReady(id);
  orders.advance(id, 'completed');
  const skip = order();
  service.bind(skip, owner, accept);
  orders.advance(skip, 'completed');
  orders.advance(order(), 'ready'); // no permission
  assert.equal(sends.length, 1);
});

test('WeChat rejection and ambiguous send preserve ready and never consume twice', async () => {
  for (const [response, outcome] of [[() => Response.json({ errcode: 43101 }), 'failed'],
    [() => { throw new Error('timeout'); }, 'unknown'], [() => Response.json({}), 'unknown']]) {
    const count = sends.length;
    send = response;
    const id = order('making');
    service.bind(id, owner, accept);
    orders.advance(id, 'ready');
    await tick();
    assert.equal(orders.get(id).status, 'ready');
    assert.equal(state(id).state, outcome);
    await service.sendReady(id);
    assert.equal(sends.length, count + 1);
    assert.throws(() => service.bind(id, owner, accept), { status: 409 });
  }
});

test('rotated template, completion during token acquisition and token failure suppress send', async () => {
  const count = sends.length;
  const id = order();
  service.bind(id, owner, accept);
  process.env.WX_PICKUP_TEMPLATE_ID = 'different';
  try { orders.advance(id, 'ready'); } finally { process.env.WX_PICKUP_TEMPLATE_ID = templateId; }
  assert.equal(state(id).state, 'skipped');
  const race = order();
  service.bind(race, owner, accept);
  orders.advance(race, 'ready');
  orders.advance(race, 'completed');
  await tick();
  assert.equal(state(race).state, 'skipped');
  require('../src/services/wechat-token').invalidateAccessToken('test-token');
  getToken = () => Response.json({ errcode: 40125 });
  const failId = order();
  service.bind(failId, owner, accept);
  orders.advance(failId, 'ready');
  await tick();
  assert.deepEqual(state(failId), { state: 'failed', result_code: 'token' });
  assert.equal(orders.get(failId).status, 'ready');
  assert.equal(sends.length, count);
});

test('detail tap prompts only once on accepted grant, retries registration only, reject does not POST', async () => {
  let page, prompts = 0, posts = 0, failBind = true, decision = 'reject';
  const wx = { requestSubscribeMessage({ tmplIds, success }) { prompts++; success({ [tmplIds[0]]: decision }); } };
  vm.runInNewContext(fs.readFileSync(path.resolve(__dirname, '../../miniprogram/pages/order-detail/order-detail.js'), 'utf8'), {
    wx, Page(p) { page = p; }, require(module) {
      if (module.endsWith('/api')) return { request: async () => { posts++; if (failBind) throw Error(); return { state: 'bound' }; } };
      if (module.endsWith('order-view')) return { presentOrder: (o) => o };
      if (module.endsWith('locale')) return { getLanguage: () => 'zh', t: (zh) => zh };
      if (module.endsWith('/images')) return { markBroken() {} };
      throw Error('unexpected module');
    },
  });
  page.id = 1;
  page.setData = (changes) => Object.assign(page.data, changes);
  page.refresh = () => {};
  page.showOrder({ status: 'paid', pickupNotification: { state: 'available', templateId } });
  assert.equal(prompts, 0);
  await page.subscribePickup();
  assert.equal(page.data.reminder, 'declined');
  assert.equal(posts, 0);
  decision = 'accept';
  await Promise.all([page.subscribePickup(), page.subscribePickup()]);
  assert.equal(page.data.reminder, 'unsaved');
  failBind = false;
  await page.subscribePickup();
  assert.equal(page.data.reminder, 'bound');
  assert.equal(page.data.canSubscribe, false);
  assert.equal(prompts, 2);
  assert.equal(posts, 2);
});
