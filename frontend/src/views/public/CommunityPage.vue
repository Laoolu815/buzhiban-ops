<template>
  <div class="community-page">
    <div class="page-title">
      <span class="eyebrow">PEER COMMUNITY</span>
      <h1>白袍之间的匿名交流</h1>
      <p>值班室夜话 · 匿名投稿 · 同行互助 — 13 篇值班话题</p>
    </div>

    <ServiceGuides center="community" />

    <div class="info">
      🤝 交流公约：保持善意 · 尊重同行 · 匿名但真实 · 禁止医疗建议之外的内容
    </div>

    <div class="section-heading"><h2>值班室夜话</h2><p>共 {{ articles.length }} 篇</p></div>
    <div v-if="articles.length" class="feature-grid">
      <router-link v-for="a in articles" :key="a.id" :to="`/learn/article/${a.id}`" class="feature-card">
        <div class="num">{{ a.category?.name || '社区' }}</div>
        <h3>{{ a.title }}</h3>
        <p>{{ a.excerpt || a.summary || '点击查看全文' }}</p>
      </router-link>
    </div>
    <div v-else class="empty"><p>暂无值班夜话。</p></div>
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
    articles.value = (r.data.items || r.data.data || r.data || []).filter(
      (a: any) => a.category?.slug === 'night-duty-talk'
    )
  } catch {}
})
</script>

<style lang="scss" scoped>
.community-page { padding: 0; }
.page-title {
  padding: 22px 26px; background: white; border: 1px solid var(--line);
  border-radius: 18px; border-left: 6px solid var(--coral); margin-bottom: 20px;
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
  .num { font-size: 12px; font-weight: 700; color: var(--coral); letter-spacing: 1px; }
  h3 { margin: 9px 0 5px; font-size: 19px; }
  p { font-size: 13px; color: var(--muted); line-height: 1.6; }
}
</style>
