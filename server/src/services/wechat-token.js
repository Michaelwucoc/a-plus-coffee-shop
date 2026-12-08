const config = require('../config');
const { fail } = require('../util');

let token = '';
let validUntil = 0;
let pending;

async function refresh() {
  const { appid, secret } = config.wx;
  if (!appid || !secret) fail('微信服务尚未配置', 503);
  try {
    const res = await fetch('https://api.weixin.qq.com/cgi-bin/stable_token', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ grant_type: 'client_credential', appid, secret }),
      signal: AbortSignal.timeout(5000), redirect: 'error',
    });
    const data = await res.json();
    if (!res.ok || data.errcode || typeof data.access_token !== 'string' || !data.access_token || !(data.expires_in > 0)) throw new Error();
    token = data.access_token;
    validUntil = Date.now() + Math.max(0, data.expires_in - 120) * 1000;
    return token;
  } catch {
    fail('微信服务暂不可用', 503);
  }
}

// Process-local only. Concurrent phone and subscription requests share one refresh.
async function getAccessToken() {
  if (token && Date.now() < validUntil) return token;
  if (!pending) pending = refresh().finally(() => { pending = null; });
  return pending;
}

function invalidateAccessToken(rejectedToken) {
  if (token === rejectedToken) validUntil = 0;
}

module.exports = { getAccessToken, invalidateAccessToken };
