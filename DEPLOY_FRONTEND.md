# Vercel 部署说明

## 方式一：GitHub 自动部署（推荐）

1. 打开 https://vercel.com/new → Import Third-Party Repository → 选 buzhiban-ops
2. Framework: **Vite**（自动识别）
3. Build Command: `cd frontend && npm run build`
4. Output Directory: `frontend/dist`
5. **Environment Variables**（必须）：
   - `VITE_API_BASE` = `https://buzhiban-ops-backend.onrender.com/api`
     （替换成 Render 后端部署完成后的真实 URL，结尾带 `/api`）
6. 点 Deploy

## 方式二：Vercel CLI（需要先 npm i -g vercel）

```bash
cd /Users/Zhuanz/今晚不值班
vercel --prod
```

## 为什么用 VITE_API_BASE 而不是同域名反代？

Vercel 静态托管不适合 Node.js 后端 + PostgreSQL 动态服务。后端部署到 Render。
前端通过 VITE_API_BASE 环境变量在 build 时注入 Render 的公网地址。
后端 CORS 白名单允许 Vercel 域名。

## 更新部署

代码 push 到 GitHub 后 Vercel 自动重新 build + deploy。
