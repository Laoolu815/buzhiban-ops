<template>
  <div class="grow-page">
    <header class="container page-hero">
      <span class="eyebrow">青年医生成长中心</span>
      <h1>从临床到职业成长</h1>
      <p>临床能力、科研学习与职业方向，把方向拆成可以执行的行动。</p>
    </header>
    <div class="container">
      <ServiceGuides center="grow" heading="成长行动指南" />
      <div class="grow-grid">
        <div
          v-for="g in growDirections"
          :key="g.title"
          class="grow-card card"
          :class="{ expanded: activeGrow === g.title }"
          :style="{ '--accent': g.color }"
          @click="toggle(g.title)"
        >
          <div class="gc-top">
            <div class="gc-icon">{{ g.icon }}</div>
            <div class="gc-info">
              <h3>{{ g.title }}</h3>
              <p>{{ g.desc }}</p>
            </div>
          </div>

          <!-- 展开的相关文章列表 -->
          <transition name="expand">
            <div v-if="activeGrow === g.title" class="gc-articles" @click.stop>
              <div v-if="getArticles(g).length" class="article-list">
                <router-link
                  v-for="a in getArticles(g)" :key="a.id"
                  :to="`/learn/article/${a.id}`"
                  class="article-item"
                >
                  <span class="ai-tag" :style="{ background: g.color }">{{ extractPrefix(a.title) }}</span>
                  <span class="ai-title">{{ stripPrefix(a.title) }}</span>
                </router-link>
              </div>
              <div v-else class="gc-empty">
                相关文章正在整理中，先去 <router-link to="/learn">白衣学习</router-link> 看看
              </div>
            </div>
          </transition>

          <span class="gc-cta">{{ activeGrow === g.title ? '收起 ↑' : '查看 →' }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import ServiceGuides from '@/components/ServiceGuides.vue'
import { ref, onMounted } from 'vue'
import api from '@/api/client'

interface GrowDir { icon: string; title: string; desc: string; color: string; keywords: string[]; prefixes?: string[] }
interface Article {
  id: string; title: string;
  summary?: string; excerpt?: string; body?: string;
  published_at?: string; publishedAt?: string;
  category?: { slug?: string; name?: string } | string
}

// 成长中心：排除 night-duty-talk 社区独享（值班话题）
const GROW_EXCLUDE = ['night-duty-talk']

const allArticles = ref<Article[]>([])
const activeGrow = ref<string | null>(null)

const growDirections: GrowDir[] = [
  { icon: '📋', title: '实习规培指南', desc: '从入科到出科的完整清单', color: '#377DA8', keywords: ['实习','第一次','入科','规培'] },
  { icon: '💪', title: '临床工作能力', desc: '值班、应急、团队协作', color: '#173653', keywords: ['值班','急诊','处理'] },
  { icon: '💬', title: '医患沟通', desc: '说人话、会倾听、懂边界', color: '#5C9A96', keywords: ['沟通','家属','告知','坏消息'] },
  { icon: '🔬', title: '科研入门', desc: '从病例报告到 RCT', color: '#9C89B8', keywords: ['科研','文献','RCT','病例'] },
  { icon: '📝', title: '论文写作', desc: 'SCI 与中文期刊实用指南', color: '#377DA8', keywords: ['论文','写作','发表'] },
  { icon: '🧭', title: '职业规划', desc: '住院医到主治的十年地图', color: '#FFC857', keywords: ['考研','年度','目标','成长'] },
  { icon: '📖', title: '学习方法', desc: '白袍的高效学习工具包', color: '#D68D85', keywords: ['笔记','学习','方法'] },
  { icon: '❤️', title: '医生职业生活', desc: '不做燃烧自己的蜡烛', color: '#D68D85', keywords: ['情绪','压力','难忘'] },
  { icon: '🌱', title: '个人成长计划', desc: '定制你的年度成长路线', color: '#5C9A96', keywords: ['成长','目标','年度'] },
]

function toggle(title: string) {
  activeGrow.value = activeGrow.value === title ? null : title
}
function extractPrefix(t: string) { const m = t.match(/^\[(.+?)\]/); return m ? m[1] : '' }
function stripPrefix(t: string) { return t.replace(/^\[.+?\]\s*/, '') }

function getArticles(g: GrowDir) {
  return allArticles.value.filter(a => g.keywords.some(k => a.title.includes(k))).slice(0, 5)
}

onMounted(async () => {
  try {
    const data: any = await api.get('/public/articles', { params: { page_size: 36 } })
    const raw = Array.isArray(data) ? data : (data?.items || [])
    allArticles.value = raw.filter((a: any) => {
      const c = a.category
      const slug = typeof c === 'object' ? c?.slug : c
      return !GROW_EXCLUDE.includes(slug || '')
    })
  } catch { /* 静默 */ }
})
</script>

<style lang="scss" scoped>
.grow-page { padding: 48px 0; }
.page-header { text-align: center; margin-bottom: 40px; }
.page-header h1 { margin: 0 0 8px; font-size: 32px; color: var(--navy); letter-spacing: -0.5px; }
.page-header p { margin: 0; color: var(--text-secondary); }

.grow-grid {
  display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px;
}
.grow-card {
  padding: 24px; cursor: pointer; transition: all 0.25s;
  border-left: 4px solid var(--accent);
  display: flex; flex-direction: column;
  &:hover { transform: translateY(-3px); box-shadow: var(--shadow-lg); }
  &.expanded { grid-column: span 3; transform: none; }
}
.gc-top { display: flex; gap: 14px; align-items: flex-start; }
.gc-icon { font-size: 32px; flex-shrink: 0; }
.gc-info h3 { margin: 0 0 4px; font-size: 17px; color: var(--navy); }
.gc-info p { margin: 0; font-size: 13px; color: var(--text-secondary); }

.gc-articles {
  margin-top: 18px; padding-top: 16px;
  border-top: 1px dashed var(--border);
}
.article-list { display: flex; flex-direction: column; gap: 8px; }
.article-item {
  display: flex; align-items: center; gap: 10px;
  padding: 10px 14px; background: #f8fafb; border-radius: 8px;
  text-decoration: none; color: inherit; transition: all 0.15s;
  &:hover { background: var(--fog-blue-gray); text-decoration: none; }
  .ai-tag {
    font-size: 11px; color: white; padding: 2px 8px;
    border-radius: 4px; flex-shrink: 0; font-weight: 500;
  }
  .ai-title { font-size: 13px; color: var(--navy); }
}
.gc-empty { font-size: 13px; color: var(--text-muted); text-align: center; padding: 16px 0; }

.gc-cta { font-size: 13px; color: var(--accent); font-weight: 500; margin-top: 12px; }

.expand-enter-active, .expand-leave-active { transition: all 0.25s ease; overflow: hidden; }
.expand-enter-from, .expand-leave-to { opacity: 0; max-height: 0; }
.expand-enter-to, .expand-leave-from { opacity: 1; max-height: 320px; }

@media (max-width: 900px) {
  .grow-grid { grid-template-columns: repeat(2, 1fr); }
  .grow-card.expanded { grid-column: span 2; }
}
@media (max-width: 600px) {
  .grow-grid { grid-template-columns: 1fr; }
  .grow-card.expanded { grid-column: span 1; }
}
</style>
