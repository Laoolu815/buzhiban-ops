<template>
  <div class="not-found">
    <div class="nf-inner">
      <div class="nf-mark" aria-hidden="true">☾</div>
      <p class="nf-code" aria-hidden="true">404</p>
      <h1>呼叫器不在服务区</h1>
      <p class="nf-desc">你要找的页面可能被夜诊患者占用了，或者 URL 输错了。</p>
      <div class="nf-actions">
        <router-link to="/" class="nf-btn-primary">回到首页 →</router-link>
        <router-link to="/help" class="nf-btn-ghost">查看帮助</router-link>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
// 404 page — 轻量无依赖，配色对齐 V3 设计系统
</script>

<style lang="scss" scoped>
.not-found {
  min-height: 100vh; display: flex; align-items: center; justify-content: center;
  padding: 60px 20px; text-align: center;
  background: radial-gradient(100% 90% at 50% 0%, #f0f0e9 0%, #f7f7f3 60%);
  font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
}
.nf-inner { max-width: 440px; }
.nf-mark {
  width: 54px; height: 54px; margin: 0 auto 20px; border-radius: 15px;
  background: #dfc391; border: 1px solid #d4b47d; color: #193447;
  display: grid; place-items: center; font-size: 30px; line-height: 1;
}
.nf-code {
  margin: 0; font-size: 78px; font-weight: 800; line-height: 1;
  letter-spacing: -2px; color: #142d41; font-variant-numeric: tabular-nums;
}
.nf-code::after {
  content: ""; display: block; width: 28px; height: 2px; margin: 16px auto 0;
  background: #c49a58; border-radius: 2px;
}
h1 { font-size: 21px; font-weight: 750; color: #142d41; margin: 18px 0 8px; letter-spacing: -0.2px; }
.nf-desc { font-size: 13px; color: #61717a; margin: 0 0 30px; line-height: 1.75; }
.nf-actions { display: flex; gap: 10px; justify-content: center; flex-wrap: wrap; }
.nf-btn-primary, .nf-btn-ghost {
  display: inline-flex; align-items: center; justify-content: center; min-height: 42px;
  padding: 10px 20px; border-radius: 8px; font-size: 13px; font-weight: 650;
  text-decoration: none; transition: background-color 0.15s ease, border-color 0.15s ease, box-shadow 0.15s ease;
  &:focus-visible { outline: 3px solid #142d41; outline-offset: 2px; }
}
.nf-btn-primary {
  background: #142d41; color: #fff;
  &:hover { background: #25465b; box-shadow: 0 6px 18px #142d4126; text-decoration: none; color: #fff; }
}
.nf-btn-ghost {
  background: #fff; color: #142d41; border: 1px solid #dbe3e1;
  &:hover { background: #eef1ed; border-color: #cdd9d5; text-decoration: none; color: #142d41; }
}
</style>
