const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const os = require('node:os');
const path = require('node:path');
const { once } = require('node:events');
const { before, after, test } = require('node:test');
const express = require('express');

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'aplus-member-'));
Object.assign(process.env, { NODE_ENV: 'test', CAFE_DATA_DIR: tmp, CAFE_UPLOAD_DIR: path.join(tmp, 'uploads'), WX_APPID: 'wx-test-member', WX_SECRET: 'test-only', JWT_SECRET: 'local-tests' });
const { db } = require('../src/db');
const { signToken } = require('../src/auth');
const { getAccessToken, invalidateAccessToken } = require('../src/services/wechat-token');
const app = express();
app.use(express.json(), require('../src/routes/app'));
app.use((err, req, res, next) => res.status(err.status || 500).json({ message: err.message }));
let server;
const calls = [];
const consumed = new Set();
let tokenCalls = 0;
const originalFetch = global.fetch;
before(async () => {
  global.fetch = async (url, options) => {
    const { hostname, pathname, searchParams } = new URL(url);
    assert.equal(hostname, 'api.weixin.qq.com');
    calls.push(pathname);
    if (pathname === '/sns/jscode2session') {
      const code = searchParams.get('js_code');
      return Response.json({ openid: `openid-${code}`, session_key: 'private' });
    }
    if (pathname === '/cgi-bin/stable_token') {
      assert.deepEqual(JSON.parse(options.body), { grant_type: 'client_credential', appid: 'wx-test-member', secret: 'test-only' });
      tokenCalls++;
      return Response.json({ access_token: `local-token-${tokenCalls}`, expires_in: 7200 });
    }
    assert.equal(pathname, '/wxa/business/getuserphonenumber');
    assert.match(searchParams.get('access_token'), /^local-token-/);
    const { code } = JSON.parse(options.body);
    if (consumed.has(code)) return Response.json({ errcode: 40163 });
    consumed.add(code);
    if (code === 'timeout') throw new Error('upstream failed');
    if (code === 'rejected-token') return Response.json({ errcode: 42001 });
    return Response.json({ errcode: 0, phone_info: { purePhoneNumber: '13900000001', countryCode: '86', watermark: { appid: code === 'foreign' ? 'another-app' : 'wx-test-member' } } });
  };
  server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
});
after(async () => {
  global.fetch = originalFetch;
  if (server) await new Promise(resolve => server.close(resolve));
  db.close();
  fs.rmSync(tmp, { recursive: true, force: true });
});
function api(method, route, data, token) {
  return new Promise((resolve, reject) => {
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers.Authorization = `Bearer ${token}`;
    const req = http.request({ hostname: '127.0.0.1', port: server.address().port, path: route, method, headers }, res => {
      let text = '';
      res.setEncoding('utf8').on('data', chunk => { text += chunk; }).on('end', () => resolve({ status: res.statusCode, body: JSON.parse(text) }));
    });
    req.on('error', reject);
    req.end(data ? JSON.stringify(data) : undefined);
  });
}
const login = async code => (await api('POST', '/login', { code, devId: 'ignored', role: 'staff', phone: 'invented' })).body.data;

test('returning OpenID retains identity, old profile and staff role; first login needs no profile', async () => {
  const first = await login('first');
  assert.equal(first.isNew, true);
  assert.equal(first.user.role, 'customer');
  assert.equal(first.user.phone, '');
  assert.equal(first.user.openid, undefined);
  assert.equal(first.user.session_key, undefined);
  db.prepare("UPDATE users SET nickname='旧会员', role='staff', phone='13800000001' WHERE id=?").run(first.user.id);
  const again = await login('first');
  assert.equal(again.isNew, false);
  const profile = (await api('GET', '/me', null, again.token)).body.data;
  assert.deepEqual([profile.id, profile.nickname, profile.phone, profile.role], [first.user.id, '旧会员', '13800000001', 'staff']);
  assert.equal(profile.stats.active, 0);
});

test('only authenticated customer token may save its own fields, including manual phone and explicit clear', async () => {
  const a = await login('manual');
  const b = await login('other');
  const data = { phoneCode: 'unused' };
  const previous = calls.length;
  assert.equal((await api('PUT', '/me', data)).status, 401);
  assert.equal((await api('PUT', '/me', data, signToken({ kind: 'admin' }))).status, 401);
  assert.equal(calls.length, previous);
  const updated = (await api('PUT', '/me', { id: b.user.id, role: 'staff', nickname: '  小明 ', phone: '13800000000' }, a.token)).body.data;
  assert.deepEqual([updated.id, updated.role, updated.nickname, updated.phone], [a.user.id, 'customer', '小明', '13800000000']);
  assert.equal((await api('GET', '/me', null, b.token)).body.data.phone, '');
  assert.equal((await api('PUT', '/me', { nickname: '改称呼' }, a.token)).body.data.phone, '13800000000');
  assert.equal((await api('PUT', '/me', { phone: 'abc' }, a.token)).status, 400);
  assert.equal((await api('PUT', '/me', { phone: '' }, a.token)).body.data.phone, '');
  assert.equal(calls.length, previous);
});

test('phone code is exchanged on the server; invalid, replayed and mismatched codes do not partially write', async () => {
  const a = await login('wxphone');
  const b = await login('wxother');
  const previous = calls.length;
  assert.equal((await api('PUT', '/me', { phoneCode: '', nickname: 'no' }, a.token)).status, 400);
  assert.equal((await api('PUT', '/me', { phoneCode: 'ok', phone: '13800000000' }, a.token)).status, 400);
  assert.equal(calls.length, previous);
  const saved = (await api('PUT', '/me', { phoneCode: 'ok', nickname: '本人', id: b.user.id }, a.token)).body.data;
  assert.equal(saved.phone, '13900000001');
  assert.equal((await api('GET', '/me', null, b.token)).body.data.phone, '');
  for (const [code, status] of [['ok', 400], ['foreign', 400], ['timeout', 503], ['rejected-token', 400]]) {
    assert.equal((await api('PUT', '/me', { nickname: '不应写入', phoneCode: code }, a.token)).status, status);
  }
  const profile = (await api('GET', '/me', null, a.token)).body.data;
  assert.equal(profile.nickname, '本人');
  assert.equal(profile.phone, '13900000001');
});

test('concurrent token consumers share refresh, cached calls avoid network', async () => {
  invalidateAccessToken(await getAccessToken());
  const previous = tokenCalls;
  const tokens = await Promise.all(Array.from({ length: 8 }, getAccessToken));
  assert.equal(new Set(tokens).size, 1);
  assert.equal(await getAccessToken(), tokens[0]);
  assert.equal(tokenCalls, previous + 1);
});
