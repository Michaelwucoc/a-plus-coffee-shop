const path = require('path');
const express = require('express');
const config = require('./config');
const { seed } = require('./seed');
const { AppError } = require('./util');
const orders = require('./services/orders');

seed();

const app = express();
if (config.production) app.set('trust proxy', 'loopback');
app.disable('x-powered-by');
app.use((_req, res, next) => {
  res.set('X-Content-Type-Options', 'nosniff');
  res.set('Referrer-Policy', 'no-referrer');
  next();
});
app.use('/api', (_req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
});

app.use('/api/pay', require('./routes/pay')); // 支付回调在 json 解析之前挂载，自行处理表单
app.use(express.json({ limit: '1mb' }));
app.use('/api/admin', require('./routes/admin'));
app.use('/api', require('./routes/app'));
app.get('/api/health', (_req, res) => res.json({ code: 0, data: 'ok' }));

const pub = path.join(__dirname, '..', 'public');
app.use('/uploads', express.static(config.uploadDir, { maxAge: '30d' }));
app.use('/admin', express.static(path.join(pub, 'admin')));
app.get('/board', (_req, res) => res.sendFile(path.join(pub, 'board.html')));
app.get('/', (_req, res) => res.redirect('/admin/'));

app.use((req, res) => res.status(404).json({ code: 404, message: `接口不存在：${req.method} ${req.path}` }));

// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  if (err instanceof AppError) return res.status(err.status).json({ code: err.code, message: err.message });
  if (err.type === 'entity.parse.failed') return res.status(400).json({ code: 1, message: '请求格式错误' });
  if (err.code === 'LIMIT_FILE_SIZE') return res.status(400).json({ code: 1, message: '图片不能超过 3MB' });
  console.error(err);
  res.status(500).json({ code: 500, message: '服务器开小差了，请稍后再试' });
});

setInterval(() => {
  const n = orders.sweepExpired();
  if (n) console.log(`[sweep] 关闭超时订单 ${n} 笔`);
}, 30 * 1000).unref();

app.listen(config.port, config.host, () => {
  console.log(`☕ 阿普拉斯咖啡 API 已启动  http://localhost:${config.port}`);
  console.log(`   后台管理  http://localhost:${config.port}/admin/`);
  console.log(`   取餐大屏  http://localhost:${config.port}/board`);
  if (config.wx.devMode) console.log('   ⚠ 未配置 WX_APPID/WX_SECRET：小程序登录处于开发模式');
  if (!config.epay.configured) console.log(`   ⚠ 未配置易支付：${config.allowMockPay ? '已启用模拟支付' : '无法支付'}`);
});
