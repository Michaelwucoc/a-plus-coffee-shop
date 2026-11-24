const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

process.env.TZ = process.env.TZ || 'Asia/Shanghai';

const env = process.env;
const epayConfigured = Boolean(env.EPAY_API && env.EPAY_PID && env.EPAY_KEY);

module.exports = {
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
  allowMockPay: env.ALLOW_MOCK_PAY !== '0' && !epayConfigured,
  dataDir: path.join(__dirname, '..', 'data'),
  uploadDir: path.join(__dirname, '..', 'public', 'uploads'),
};
