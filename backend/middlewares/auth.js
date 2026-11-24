const jwt = require('jsonwebtoken');

const SECRET_KEY = process.env.JWT_SECRET || 'your-secret-key-here';

// JWT 中间件验证
const authMiddleware = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];

  if (!token) {
    return res.status(401).json({ code: 1, message: '未授权' });
  }

  try {
    const decoded = jwt.verify(token, SECRET_KEY);
    req.user = decoded;
    next();
  } catch (error) {
    res.status(401).json({ code: 1, message: '无效的Token' });
  }
};

// 生成 Token
const generateToken = (openid) => {
  return jwt.sign({ openid }, SECRET_KEY, { expiresIn: '7d' });
};

module.exports = {
  authMiddleware,
  generateToken,
  SECRET_KEY
};
