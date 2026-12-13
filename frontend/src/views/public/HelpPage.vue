<template>
  <div class="help-page">
    <div class="page-title">
      <span class="eyebrow">HELP CENTER</span>
      <h1>新用户指南与帮助</h1>
      <p>如何使用工具库 / 学习中心 / 同行社区 · 常见问题</p>
    </div>

    <ServiceGuides center="help" />

    <div class="feature-grid">
      <router-link to="/tools" class="feature-card"><div class="num">Q1</div><h3>如何使用临床工具库？</h3><p>38 份模板按科室分类，点击即可查看详情。</p></router-link>
      <router-link to="/learn" class="feature-card"><div class="num">Q2</div><h3>学习阶段怎么选？</h3><p>根据你当前所处的临床阶段筛选 ServiceGuides 行动清单。</p></router-link>
      <router-link to="/toolbox" class="feature-card"><div class="num">Q3</div><h3>我的收藏在哪？</h3><p>免登录收藏存在本机浏览器 localStorage，零后端写入。</p></router-link>
      <div class="feature-card"><div class="num">Q4</div><h3>诊疗建议？</h3><p>站内所有模板仅供教学参考框架，诊疗以最新指南与所在医院规范为准。</p></div>
    </div>
  </div>
</template>

<script setup lang="ts">
import ServiceGuides from '@/components/ServiceGuides.vue'
</script>

<style lang="scss" scoped>
.help-page { padding: 0; }
.page-title {
  padding: 22px 26px; background: white; border: 1px solid var(--line);
  border-radius: 18px; border-left: 6px solid var(--blue); margin-bottom: 20px;
  .eyebrow { color: var(--navy); letter-spacing: 1.5px; font-weight: 700; font-size: 12px; margin-bottom: 7px; display: block; }
  h1 { font-size: 28px; margin-bottom: 4px; }
  p { margin-top: 7px; color: var(--muted); font-size: 14px; }
}
.feature-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 16px; margin-top: 24px; }
.feature-card {
  background: white; border: 1px solid var(--line);
  border-radius: 16px; padding: 20px; min-height: 140px;
  box-shadow: var(--shadow); color: inherit; text-decoration: none;
  transition: transform .18s, box-shadow .18s;
  &:hover { transform: translateY(-3px); box-shadow: 0 12px 25px rgba(23,54,83,0.1); text-decoration: none; }
  .num { font-size: 12px; font-weight: 700; color: var(--blue); letter-spacing: 1px; }
  h3 { margin: 9px 0 5px; font-size: 19px; }
  p { font-size: 13px; color: var(--muted); line-height: 1.6; }
}
</style>
