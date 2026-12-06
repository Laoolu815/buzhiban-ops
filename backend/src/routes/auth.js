const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { z } = require('zod');

const loginSchema = z.object({
  username: z.string().min(1, '请输入邮箱或用户名'),
  password: z.string().min(6, '密码至少 6 位'),
});

// 登录
router.post('/login', async (req, res, next) => {
  try {
    const { User } = require('../models');
    const { username, password } = loginSchema.parse(req.body);
    const user = await User.findOne({ where: { username } });
    if (!user) return res.status(401).json({ error: '用户名或密码错误' });
    if (!user.isActive) return res.status(403).json({ error: '账号已停用' });

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) return res.status(401).json({ error: '用户名或密码错误' });

    const accessToken = jwt.sign(
      { sub: user.id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' },
    );

    await user.update({ last_login_at: new Date() });

    res.json({
      token: accessToken,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        real_name: user.real_name,
        role: user.role,
        avatar_url: user.avatar_url,
      },
    });
  } catch (e) {
    if (e instanceof z.ZodError) return res.status(400).json({ error: e.errors[0].message });
    next(e);
  }
});

// 注册（普通用户）——仅开放给 public 注册，内部角色由 admin 创建
const registerSchema = z.object({
  username: z.string().min(3).max(40),
  email: z.string().email(),
  password: z.string().min(6),
  real_name: z.string().optional(),
});

router.post('/register', async (req, res, next) => {
  try {
    const { User } = require('../models');
    const data = registerSchema.parse(req.body);
    const existing = await User.findOne({ where: { username: data.username } });
    if (existing) return res.status(409).json({ error: '用户名已被占用' });

    const hash = await bcrypt.hash(data.password, parseInt(process.env.BCRYPT_ROUNDS || '12', 10));
    const user = await User.create({ ...data, password_hash: hash, role: 'user' });
    res.status(201).json({ id: user.id, username: user.username });
  } catch (e) {
    if (e instanceof z.ZodError) return res.status(400).json({ error: e.errors[0].message });
    next(e);
  }
});

module.exports = router;
