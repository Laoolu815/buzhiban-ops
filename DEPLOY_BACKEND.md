# === 今晚不值班 V2.3 后端 Render 部署说明 ===
# Render 会自动读取根目录 render.yaml（Blueprint），创建 Web Service + Postgres DB

## 一键部署步骤

### 方式一：Render Blueprint（最省事，推荐）

1. 登录 https://render.com
2. Dashboard → Blueprint → New Blueprint Instance
3. 选 GitHub 仓库 `Laoolu815/buzhiban-ops`
4. Branch: `main`
5. 点 Apply —— Render 会：
   - 创建 Postgres 数据库（免费版）
   - 创建 Web Service（Node.js 20, Free plan）
   - 自动注入 DATABASE_URL / PORT / NODE_ENV
   - 自动生成 JWT_SECRET

### 方式二：手动创建（更灵活）

**1. 创建 Postgres**
- New + PostgreSQL → Name: `buzhiban-ops-db` → Plan: Free
- 创建后复制 Internal Database URL

**2. 创建 Web Service**
- New + Web Service → 选 GitHub → 选 repo → Branch: main
- **Build Command**: `cd backend && npm install`
- **Start Command**: `cd backend && npm start`
- **Root Directory**: `backend`
- Plan: Free
- Runtime: Node 20

**3. 配环境变量（Environment 标签页）**
| Key | Value | 说明 |
|---|---|---|
| `DATABASE_URL` | 从上一步 Postgres 复制的 URL | 含 sslmode=require |
| `NODE_ENV` | `production` | |
| `JWT_SECRET` | 随便一个长随机串 | 用 `openssl rand -hex 32` 生成 |
| `CORS_ORIGIN` | `https://buzhiban-ops.vercel.app`（你 Vercel 前端域名） | 多个用逗号分隔 |

### 部署完成后要做的事

服务首次 build + deploy 后，**种子数据是空的**。需要用 curl 跑一次 seed：

```bash
# 等服务启动成功（/health 返回 {"ok":true}）
curl -X POST "https://buzhiban-ops-backend.onrender.com/api/admin/seed" \
  -H "Content-Type: application/json"
```

或者在 Render Shell 里手动执行：
```bash
cd backend && node src/seeders/run.js
```

### 注意事项

- Render 免费版：自动休眠，首次请求会冷启动（~10s）
- Postgres 免费版：30 天无活动自动挂起，可手动唤醒
- 不要把本地 .env 推上 GitHub（.gitignore 已排除）
- DATABASE_URL 里的 sslmode=require 会被 sequelize.js 正确解析
