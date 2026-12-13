<template>
  <div class="grow-page">
    <div class="page-title">
      <span class="eyebrow">GROWTH CENTER</span>
      <h1>从临床到职业成长</h1>
      <p>临床工作能力 · 医患沟通 · 科研入门 · 情绪管理 — 23 篇实战文章</p>
    </div>

    <ServiceGuides center="grow" />

    <div class="section-heading"><h2>成长文章</h2><p>共 {{ articles.length }} 篇</p></div>
    <div v-if="articles.length" class="feature-grid">
      <router-link v-for="a in articles" :key="a.id" :to="`/learn/article/${a.id}`" class="feature-card">
        <div class="num">{{ a.category?.name || '成长' }}</div>
        <h3>{{ a.title }}</h3>
        <p>{{ a.excerpt || a.summary || '点击查看全文' }}</p>
      </router-link>
    </div>
    <div v-else class="empty"><p>暂无内容，请稍后再来。</p></div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import ServiceGuides from '@/components/ServiceGuides.vue'
import axios from 'axios'

const API = import.meta.env.VITE_API_BASE || 'https://buzhiban-ops-backend-production.up.railway.app'
const articles = ref<any[]>([])

onMounted(async () => {
  try {
    const r = await axios.get(`${API}/api/public/articles`)
    // 除了 community 独享的 night-duty-talk 外，全部展示
    articles.value = (r.data.items || r.data.data || r.data || []).filter(
      (a: any) => a.category?.slug !== 'night-duty-talk'
    )
  } catch {}
})
</script>

<style lang="scss" scoped>
.grow-page { padding: 0; }
.page-title {
  padding: 22px 26px; background: white; border: 1px solid var(--line);
  border-radius: 18px; border-left: 6px solid var(--purple); margin-bottom: 20px;
  .eyebrow { color: var(--navy); letter-spacing: 1.5px; font-weight: 700; font-size: 12px; margin-bottom: 7px; display: block; }
  h1 { font-size: 28px; margin-bottom: 4px; }
  p { margin-top: 7px; color: var(--muted); font-size: 14px; }
}
.section-heading { display: flex; align-items: flex-end; gap: 12px; margin: 26px 0 14px; h2 { font-size: 22px; } p { font-size: 13px; color: var(--muted); margin-top: 5px; } }

.feature-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 16px; }
.feature-card {
  background: white; border: 1px solid var(--line);
  border-radius: 16px; padding: 20px; min-height: 150px;
  box-shadow: var(--shadow); color: inherit; text-decoration: none;
  transition: transform .18s, box-shadow .18s;
  &:hover { transform: translateY(-3px); box-shadow: 0 12px 25px rgba(23,54,83,0.1); text-decoration: none; }
  .num { font-size: 12px; font-weight: 700; color: var(--purple); letter-spacing: 1px; }
  h3 { margin: 9px 0 5px; font-size: 19px; }
  p { font-size: 13px; color: var(--muted); line-height: 1.6; }
}
</style>
