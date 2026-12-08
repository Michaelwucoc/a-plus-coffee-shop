const assert = require('node:assert/strict');
const { after, test } = require('node:test');

let definition;
let profile;
let failNextSave = false;
const requests = [];
const storage = new Map();
global.Page = value => { definition = value; };
global.wx = {
  getStorageSync: key => storage.get(key), setStorageSync: (key, value) => storage.set(key, value),
  setNavigationBarTitle() {}, showToast() {}, stopPullDownRefresh() {},
  login(options) { requests.push('wx.login'); options.success({ code: 'login-code' }); },
  request(options) {
    const route = new URL(options.url).pathname.split('/').pop();
    requests.push({ route, method: options.method, data: options.data });
    if (route === 'login') return options.success({ statusCode: 200, data: { code: 0, data: { user: profile, token: 'test-session' } } });
    assert.equal(route, 'me');
    assert.equal(options.header.Authorization, 'Bearer test-session');
    if (options.method === 'PUT') {
      if (failNextSave) {
        failNextSave = false;
        return options.success({ statusCode: 400, data: { code: 1, message: '授权已失效' } });
      }
      profile = { ...profile, nickname: options.data.nickname ?? profile.nickname, phone: options.data.phone ?? (options.data.phoneCode ? '13900000001' : profile.phone) };
    }
    options.success({ statusCode: 200, data: { code: 0, data: { ...profile } } });
  },
};
require('../../miniprogram/pages/me/me');
after(() => { delete global.Page; delete global.wx; });
const page = () => ({ ...definition, data: { ...definition.data }, setData(patch) { Object.assign(this.data, patch); } });
const submit = (nickname, phone) => ({ detail: { value: { nickname, phone } } });
const consent = code => ({ detail: { code, errMsg: 'getPhoneNumber:ok' } });

test('guest view and refresh have no login; refusal, cancellation, final save and expired-code fallback', async () => {
  profile = { id: 1, role: 'customer', nickname: '', phone: '', stats: { active: 0, coupons: 0 } };
  const me = page();
  await me.onShow();
  await me.onPullDownRefresh();
  assert.deepEqual(requests, []);
  await me.signIn();
  assert.deepEqual(requests.map(r => r.route || r), ['wx.login', 'login', 'me']);
  assert.equal(me.data.profile.id, 1);
  me.edit();
  me.selectPhone({ detail: { errMsg: 'getPhoneNumber:fail user deny' } });
  assert.equal(me.data.phoneState, 'denied');
  await me.save(submit('自选昵称', ''));
  assert.deepEqual(requests.at(-1).data, { nickname: '自选昵称' });
  const count = requests.length;
  me.edit(); me.selectPhone(consent('discard')); me.closeEdit();
  assert.equal(me.phoneCode, '');
  assert.equal(requests.length, count);
  me.edit(); me.selectPhone(consent('save-once'));
  assert.equal(me.data.phoneState, 'selected');
  assert.equal(requests.length, count);
  await me.save(submit('自选昵称'));
  assert.deepEqual(requests.at(-1).data, { phoneCode: 'save-once' });
  assert.equal(me.data.maskedPhone, '•••• 0001');
  me.edit(); me.selectPhone(consent('expired')); failNextSave = true;
  await me.save(submit('新昵称'));
  assert.equal(me.data.phoneState, 'failed');
  assert.equal(me.data.editing, true);
  assert.equal(me.phoneCode, '');
  await me.save(submit('新昵称', '13800000000'));
  assert.deepEqual(requests.at(-1).data, { nickname: '新昵称', phone: '13800000000' });
});
