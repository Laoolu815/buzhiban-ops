const jwt = require('jsonwebtoken');
const { User } = require('../models');

module.exports = async function auth(req, res, next) {
  try {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;
    if (!token) return res.status(401).json({ error: '请先登录' });

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findByPk(decoded.sub, { attributes: { exclude: ['password_hash'] } });
    if (!user || !user.isActive) return res.status(401).json({ error: '账号无效或已停用' });

    req.user = user;
    next();
  } catch (e) {
    if (e.name === 'TokenExpiredError') return res.status(401).json({ error: '登录已过期' });
    if (e.name === 'JsonWebTokenError') return res.status(401).json({ error: '无效令牌' });
    next(e);
  }
};
