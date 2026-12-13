<template>
  <div class="not-found">
    <div class="nf-inner">
      <div class="nf-emoji">🌙</div>
      <h1>404</h1>
      <p class="nf-title">呼叫器不在服务区</p>
      <p class="nf-desc">你要找的页面可能被夜诊患者占用了，或者 URL 输错了。</p>
      <div class="nf-actions">
        <router-link to="/" class="nf-btn-primary">回到首页 →</router-link>
        <router-link to="/help" class="nf-btn-ghost">查看帮助</router-link>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
// 404 page — 轻量无依赖
</script>

<style lang="scss" scoped>
.not-found {
  min-height: 70vh;
  display: flex; align-items: center; justify-content: center;
  padding: 60px 20px;
  text-align: center;
  background: var(--bg-page);
}
.nf-inner { max-width: 480px; }
.nf-emoji { font-size: 72px; margin-bottom: 8px; }
h1 {
  font-size: 96px; font-weight: 800; letter-spacing: -3px;
  margin: 0; color: var(--navy); line-height: 1;
}
.nf-title { font-size: 22px; font-weight: 700; color: var(--midnight-blue); margin: 12px 0 8px; }
.nf-desc { font-size: 14px; color: var(--text-secondary); margin: 0 0 32px; line-height: 1.6; }
.nf-actions { display: flex; gap: 12px; justify-content: center; flex-wrap: wrap; }
.nf-btn-primary {
  display: inline-block; padding: 12px 24px;
  background: var(--navy); color: white; text-decoration: none;
  border-radius: 10px; font-size: 14px; font-weight: 600;
  transition: all 0.2s;
  &:hover { background: var(--midnight-blue); transform: translateY(-1px); text-decoration: none; color: white; }
}
.nf-btn-ghost {
  display: inline-block; padding: 12px 24px;
  border: 1px solid var(--border); color: var(--midnight-blue);
  text-decoration: none; border-radius: 10px; font-size: 14px; font-weight: 600;
  transition: all 0.2s;
  &:hover { border-color: var(--navy); text-decoration: none; }
}
</style>
