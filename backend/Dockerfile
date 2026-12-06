# Railway build context is repo root, so COPY paths start from there
FROM node:20-alpine AS builder
WORKDIR /app

# Copy backend package files (context is repo root)
COPY backend/package.json backend/pnpm-lock.yaml* ./
RUN npm install -g pnpm && pnpm install --frozen-lockfile 2>/dev/null || npm install --no-audit --no-fund

# Copy source code
COPY backend/src/ ./src/
COPY backend/seeders/ ./seeders/

FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=4000

COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/src ./src
COPY --from=builder /app/seeders ./seeders
COPY backend/package.json ./

RUN mkdir -p uploads

EXPOSE 4000
CMD ["node", "src/app.js"]
