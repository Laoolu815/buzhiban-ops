const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const sequelize = require('./config/sequelize');

const app = express();

// API 统一输出 snake_case，兼容前端字段约定
function toSnakeCase(key) {
  return key.replace(/[A-Z]/g, (char) => `_${char.toLowerCase()}`);
}

function toCamelCase(key) {
  return key.replace(/_([a-z])/g, (_, char) => char.toUpperCase());
}

function normalizeInput(value) {
  if (Array.isArray(value)) return value.map(normalizeInput);
  if (!value || typeof value !== 'object') return value;
  const result = {};
  for (const [key, item] of Object.entries(value)) {
    result[toCamelCase(key)] = normalizeInput(item);
  }
  return result;
}

function normalizeResponse(value, seen = new Set()) {
  if (Array.isArray(value)) return value.map((item) => normalizeResponse(item, seen));
  if (!value || typeof value !== 'object') return value;
  if (value instanceof Date) return value;
  if (typeof value.toJSON === 'function') value = value.toJSON();
  if (!value || typeof value !== 'object' || seen.has(value)) return value;
  seen.add(value);
  const result = {};
  for (const [key, item] of Object.entries(value)) {
    result[toSnakeCase(key)] = normalizeResponse(item, seen);
  }
  seen.delete(value);
  return result;
}

app.use((req, res, next) => {
  const json = res.json.bind(res);
  res.json = (body) => json(normalizeResponse(body));
  next();
});

// Railway / Render 等平台位于反向代理后，需要信任 X-Forwarded-For
if (process.env.NODE_ENV === 'production') {
  app.set('trust proxy', 1);
}

// 安全头
app.use(helmet({ contentSecurityPolicy: false }));

// CORS — 开发环境允许 localhost，生产从 env 读取
const corsOrigin = process.env.CORS_ORIGIN || 'http://localhost:5173';
app.use(cors({ origin: corsOrigin.split(','), credentials: true }));

// Body parser
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));
app.use((req, res, next) => {
  if (req.body && typeof req.body === 'object' && !Array.isArray(req.body)) {
    req.body = normalizeInput(req.body);
  }
  next();
});

// 速率限制
const publicLimiter = rateLimit({ windowMs: 60 * 1000, max: 120, message: { error: '请求过于频繁，请稍后再试' } });
const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 20, message: { error: '登录尝试过多，请 15 分钟后再试' } });

// Visitor 计数（内存，IP 去重 + 24h 窗口）
const visitorMap = new Map(); // ip -> lastSeen ts
const VISITOR_WINDOW = 24 * 60 * 60 * 1000;
function recordVisitor(ip) {
  if (!ip) return;
  const now = Date.now();
  visitorMap.set(ip, now);
  // 清理过期
  if (visitorMap.size > 100000) {
    for (const [k, v] of visitorMap) { if (now - v > VISITOR_WINDOW) visitorMap.delete(k); }
  }
}
function uniqueVisitorCount() {
  const now = Date.now();
  let n = 0;
  for (const v of visitorMap.values()) if (now - v < VISITOR_WINDOW) n++;
  return n;
}
app.use('/api/public', (req, res, next) => {
  const ip = req.headers['x-forwarded-for']?.split(',')[0].trim() || req.ip;
  recordVisitor(ip);
  next();
});

// 路由
app.use('/api/public', publicLimiter, require('./routes/public'));
app.use('/api/auth', authLimiter, require('./routes/auth'));
app.use('/api/admin', require('./middleware/auth'), require('./routes/admin'));
app.use('/api/resources', publicLimiter, require('./routes/resources'));

// 健康检查
app.get('/health', (req, res) => res.json({ ok: true, ts: Date.now() }));

// 错误处理中间件（放在最后）
app.use((err, req, res, next) => {
  console.error('[ERR]', err.message, err.stack?.slice(0, 200));
  if (err.name === 'UnauthorizedError') return res.status(401).json({ error: '未授权' });
  if (err.name === 'SequelizeValidationError') return res.status(400).json({ error: '数据校验失败', details: err.errors.map(e => e.message) });
  if (err.name === 'SequelizeUniqueConstraintError') return res.status(409).json({ error: '记录已存在' });
  res.status(err.status || 500).json({ error: err.message || '服务器内部错误' });
});

// 404
app.use((req, res) => res.status(404).json({ error: '接口不存在' }));

// Render 注入 PORT 环境变量；本地开发用 APP_PORT
const PORT = parseInt(process.env.PORT || process.env.APP_PORT || '4000', 10);
const HOST = process.env.HOST || '0.0.0.0';

async function start() {
  try {
    await sequelize.authenticate();
    console.log('✅ 数据库连接成功');
    await sequelize.sync({ alter: false }); // 不自动 alter，使用迁移脚本
    console.log('✅ 数据库同步完成');
    app.listen(PORT, HOST, () => {
      const url = process.env.NODE_ENV === 'production'
        ? `port ${PORT}`
        : `http://localhost:${PORT}`;
      console.log(`✅ 今晚不值班 V2.3 API 已启动 → ${url}`);
    });
  } catch (e) {
    console.error('❌ 启动失败:', e.message);
    process.exit(1);
  }
}

if (require.main === module) start();

// 暴露 visitor 计数给 admin/dashboard 使用
app.uniqueVisitorCount = uniqueVisitorCount;
module.exports = app;
