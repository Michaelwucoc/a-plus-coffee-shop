const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

process.env.TZ = process.env.TZ || 'Asia/Shanghai';

const env = process.env;
const production = env.NODE_ENV === 'production';
const epayConfigured = Boolean(env.EPAY_API && env.EPAY_PID && env.EPAY_KEY);

function isHttps(url) {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' && !parsed.username && !parsed.password && !parsed.search && !parsed.hash;
  } catch {
    return false;
  }
}

if (production) {
  if (!isHttps(env.PUBLIC_URL)) throw new Error('生产环境需要设置 HTTPS PUBLIC_URL');
  if (!env.JWT_SECRET || env.JWT_SECRET.length < 32 || env.JWT_SECRET.startsWith('change-me')) {
    throw new Error('生产环境需要设置至少 32 字符的随机 JWT_SECRET');
  }
  if (!env.WX_APPID || !env.WX_SECRET) throw new Error('生产环境需要设置 WX_APPID 和 WX_SECRET');
  if (!epayConfigured || !isHttps(env.EPAY_API)) throw new Error('生产环境需要设置 HTTPS 易支付地址、商户号和密钥');
}

module.exports = {
  production,
  host: env.BIND_HOST || '127.0.0.1',
  port: Number(env.PORT || 3000),
  publicUrl: (env.PUBLIC_URL || `http://localhost:${env.PORT || 3000}`).replace(/\/$/, ''),
  jwtSecret: env.JWT_SECRET || 'dev-secret-change-me',
  admin: {
    username: env.ADMIN_USERNAME || 'admin',
    password: env.ADMIN_PASSWORD || 'aplus123456',
  },
  wx: {
    appid: env.WX_APPID || '',
    secret: env.WX_SECRET || '',
    get devMode() { return !(this.appid && this.secret); },
  },
  epay: {
    api: (env.EPAY_API || '').replace(/\/$/, ''),
    pid: env.EPAY_PID || '',
    key: env.EPAY_KEY || '',
    types: (env.EPAY_TYPES || 'alipay,wxpay').split(',').map((s) => s.trim()).filter(Boolean),
    useMapi: env.EPAY_USE_MAPI === '1',
    configured: epayConfigured,
  },
  allowMockPay: !production && env.ALLOW_MOCK_PAY !== '0' && !epayConfigured,
  dataDir: env.CAFE_DATA_DIR ? path.resolve(env.CAFE_DATA_DIR) : path.join(__dirname, '..', 'data'),
  uploadDir: env.CAFE_UPLOAD_DIR ? path.resolve(env.CAFE_UPLOAD_DIR) : path.join(__dirname, '..', 'public', 'uploads'),
};
