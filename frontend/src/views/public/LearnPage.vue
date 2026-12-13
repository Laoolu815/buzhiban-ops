<template>
  <div class="learn-page">
    <!-- 页标题 -->
    <div class="page-title">
      <span class="eyebrow">LEARNING CENTER</span>
      <h1>选择你的学习阶段</h1>
      <p>临床快闪 · 值班生存指南 · 白衣成长计划 — 23 篇学习文章 + ServiceGuides 行动清单</p>
    </div>

    <!-- 阶段筛选 -->
    <div class="chips">
      <button
        v-for="s in stages"
        :key="s.key"
        :class="['chip', {active: activeStage === s.key}]"
        @click="activeStage = s.key"
      >{{ s.label }}</button>
    </div>

    <!-- ServiceGuides（5 条） -->
    <ServiceGuides center="learn" :stage="activeStage === 'all' ? undefined : activeStage" />

    <!-- 文章列表 -->
    <div class="section-heading">
      <div>
        <h2>学习文章</h2>
        <p>共 {{ articles.length }} 篇</p>
      </div>
    </div>
    <div v-if="articles.length" class="feature-grid">
      <router-link
        v-for="a in articles"
        :key="a.id"
        :to="`/learn/article/${a.id}`"
        class="feature-card"
      >
        <div class="num">{{ a.category?.name || '学习' }}</div>
        <h3>{{ a.title }}</h3>
        <p>{{ a.excerpt || a.summary || '点击查看全文' }}</p>
      </router-link>
    </div>
    <div v-else class="empty">
      <p>当前阶段没有学习文章，试试切换筛选或进入成长中心 / 同行社区。</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import ServiceGuides from '@/components/ServiceGuides.vue'
import axios from 'axios'

const API = import.meta.env.VITE_API_BASE || 'https://buzhiban-ops-backend-production.up.railway.app'

const stages = [
  { key: 'all', label: '全部阶段' },
  { key: 'intern', label: '实习阶段' },
  { key: 'resident', label: '规培住院医' },
  { key: 'advancing', label: '年轻主治医师' },
  { key: 'attending', label: '主治医师及以上' },
]
const activeStage = ref('all')
const articles = ref<any[]>([])

onMounted(async () => {
  try {
    const r = await axios.get(`${API}/api/public/articles`)
    articles.value = (r.data.items || r.data.data || r.data || []).filter((a: any) =>
      ['clinical-flash', 'survival-guide', 'white-growth'].includes(a.category?.slug)
    )
  } catch {}
})
</script>

<style lang="scss" scoped>
.learn-page { padding: 0; }
.page-title {
  padding: 22px 26px; background: white; border: 1px solid var(--line);
  border-radius: 18px; border-left: 6px solid var(--green); margin-bottom: 20px;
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
  .num { font-size: 12px; font-weight: 700; color: var(--green); letter-spacing: 1px; }
  h3 { margin: 9px 0 5px; font-size: 19px; }
  p { font-size: 13px; color: var(--muted); line-height: 1.6; }
}
</style>
