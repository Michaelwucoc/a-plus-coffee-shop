const { wx } = require('../config');
const { fail } = require('../util');
const { getAccessToken, invalidateAccessToken } = require('./wechat-token');

async function exchangePhoneCode(code) {
  if (typeof code !== 'string' || !code.trim() || code.length > 512) fail('手机号授权码无效，请重新授权或手工填写');
  const token = await getAccessToken();
  let data;
  try {
    const res = await fetch(`https://api.weixin.qq.com/wxa/business/getuserphonenumber?access_token=${encodeURIComponent(token)}`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code }),
      signal: AbortSignal.timeout(5000), redirect: 'error',
    });
    if (!res.ok) throw new Error();
    data = await res.json();
  } catch {
    fail('微信手机号服务暂不可用，请重新授权或手工填写', 503);
  }
  if ([40001, 40014, 42001].includes(data?.errcode)) invalidateAccessToken(token);
  const info = data?.phone_info;
  if (data?.errcode !== 0 || info?.watermark?.appid !== wx.appid) fail('手机号授权无效，请重新授权或手工填写');
  const { purePhoneNumber, countryCode } = info;
  if (countryCode === '86' && /^\d{11}$/.test(purePhoneNumber) && typeof purePhoneNumber === 'string') return purePhoneNumber;
  if (typeof countryCode === 'string' && /^[1-9]\d{0,2}$/.test(countryCode) && typeof purePhoneNumber === 'string' && /^\d+$/.test(purePhoneNumber) && /^[1-9]\d{6,14}$/.test(countryCode + purePhoneNumber)) return `+${countryCode}${purePhoneNumber}`;
  fail('手机号格式无效，请手工填写');
}

module.exports = { exchangePhoneCode };
