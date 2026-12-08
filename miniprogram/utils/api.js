const { API_BASE } = require('../config');

let session;
let pendingLogin;

function devDeviceId() {
  const key = 'aplus.devDeviceId';
  let id = wx.getStorageSync(key);
  if (typeof id !== 'string' || !/^[\w-]{6,64}$/.test(id)) {
    id = `device-${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
    wx.setStorageSync(key, id);
  }
  return id;
}

function getWeChatCode() {
  return new Promise((resolve) => {
    // 游客模式可能无法取得 code，本地开发服务仍可识别设备。
    wx.login({
      timeout: 8000,
      success: (result) => resolve(result.code || ''),
      fail: () => resolve(''),
    });
  });
}

function send(path, options, token) {
  const header = { 'content-type': 'application/json' };
  if (token) header.Authorization = `Bearer ${token}`;
  return new Promise((resolve, reject) => {
    wx.request({
      url: `${API_BASE.replace(/\/+$/, '')}${path}`,
      method: options.method || 'GET',
      data: options.data,
      header,
      timeout: 12000,
      success: ({ statusCode, data }) => {
        if (statusCode >= 200 && statusCode < 300 && data && data.code === 0) {
          resolve(data.data);
          return;
        }
        const error = new Error((data && data.message) || '服务暂时不可用，请重试');
        error.status = statusCode;
        reject(error);
      },
      fail: () => {
        const error = new Error('无法连接服务，请检查网络后重试');
        error.network = true;
        reject(error);
      },
    });
  });
}

function getSession() {
  if (session) return Promise.resolve(session);
  if (!pendingLogin) {
    pendingLogin = (async () => {
      try {
        const code = await getWeChatCode();
        session = await send('/login', { method: 'POST', data: { code, devId: devDeviceId() } });
        return session;
      } finally {
        pendingLogin = null;
      }
    })();
  }
  return pendingLogin;
}

async function login() {
  return (await getSession()).user;
}

async function request(path, options = {}) {
  if (options.auth === false) return send(path, options);
  const current = await getSession();
  try {
    return await send(path, options, current.token);
  } catch (error) {
    if (error.status !== 401) throw error;
    if (session === current) session = null;
    const refreshed = await getSession();
    return send(path, options, refreshed.token);
  }
}

function money(fen) {
  return (Number(fen) / 100).toFixed(2);
}

// Checking the guest view must not initiate wx.login or create a customer.
function hasSession() { return Boolean(session); }

module.exports = { request, login, money, hasSession };
