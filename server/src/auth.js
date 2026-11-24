const jwt = require('jsonwebtoken');
const config = require('./config');
const { db } = require('./db');
const { AppError } = require('./util');

function signToken(payload, expiresIn = '30d') {
  return jwt.sign(payload, config.jwtSecret, { expiresIn });
}

function readToken(req) {
  const h = req.headers.authorization || '';
  return h.startsWith('Bearer ') ? h.slice(7) : '';
}

/** 小程序用户 */
function userAuth(req, _res, next) {
  try {
    const p = jwt.verify(readToken(req), config.jwtSecret);
    if (p.kind !== 'user') throw new Error('bad kind');
    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(p.uid);
    if (!user) throw new Error('no user');
    req.user = user;
    next();
  } catch {
    next(new AppError('请先登录', 401, 401));
  }
}

/** 小程序店员 */
function staffAuth(req, res, next) {
  userAuth(req, res, (err) => {
    if (err) return next(err);
    if (req.user.role !== 'staff') return next(new AppError('仅店员可操作', 403, 403));
    next();
  });
}

/** Web 后台管理员 */
function adminAuth(req, _res, next) {
  try {
    const p = jwt.verify(readToken(req), config.jwtSecret);
    if (p.kind !== 'admin') throw new Error('bad kind');
    req.admin = p;
    next();
  } catch {
    next(new AppError('登录已失效，请重新登录', 401, 401));
  }
}

module.exports = { signToken, userAuth, staffAuth, adminAuth };
