<template>
  <div class="learn-page">
    <header class="container page-hero">
      <span class="eyebrow">白衣学习中心</span>
      <h1>选择你的学习阶段</h1>
      <p>从一个真实的学习问题开始，陪你从实习到主治。</p>
    </header>
    <div class="container">
      <!-- 学习路径 Tabs -->
      <div class="path-tabs">
        <button
          v-for="p in paths"
          :key="p.value"
          :class="{ active: currentPath === p.value }"
          @click="selectPath(p.value)"
        >{{ p.label }}</button>
      </div>

      <!-- 学习专题网格 -->
      <div class="topic-grid">
        <router-link
          v-for="t in currentTopics"
          :key="t.title"
          :to="`/learn?topic=${encodeURIComponent(t.title)}`"
          class="topic-card card"
          :style="{ borderTop: `3px solid ${t.color}` }"
        >
          <div class="topic-icon" :style="{ background: t.color }">{{ t.icon }}</div>
          <h3>{{ t.title }}</h3>
          <p>{{ t.desc }}</p>
          <span class="topic-count">📚 {{ getTopicCount(t.title) }} 篇相关文章</span>
        </router-link>
      </div>

      <LearningLibrary />
      <ServiceGuides center="learn" :stage="currentPath" heading="本阶段学习方法" />
      <!-- 本阶段推荐文章 -->
      <section class="recommend-section">
        <h2>推荐阅读 · {{ selectedTopic?.title || currentPathLabel }}</h2>
        <div v-if="recommendedArticles.length" class="recommend-grid">
          <router-link
            v-for="a in recommendedArticles"
            :key="a.id"
            :to="`/learn/article/${a.id}`"
            class="rec-card card"
          >
            <span class="rec-tag" :style="{ background: tagColor(a.title) }">{{ extractPrefix(a.title) }}</span>
            <h3>{{ stripPrefix(a.title) }}</h3>
            <p class="rec-summary">{{ a.summary || a.excerpt || '点击查看全文' }}</p>
            <span class="rec-date">{{ formatDate(a.published_at) }}</span>
          </router-link>
        </div>
        <EmptyState illustration="article"
          v-else
          icon="📖"
          title="本阶段暂无推荐"
          subtitle="更多学习文章正在整理中"
          action-text="看看全部公开文章"
          @action="selectPath('all')"
          variant="soft"
        />
      </section>

      <div class="hint-box card">
        <p>学习路径会持续完善；反馈方式请查看帮助中心。</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import ServiceGuides from '@/components/ServiceGuides.vue'
import LearningLibrary from '@/components/LearningLibrary.vue'
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import api from '@/api/client'
import EmptyState from '@/components/EmptyState.vue'

interface Topic { title: string; desc: string; icon: string; color: string; keywords: string[] }
interface Article {
  id: string; title: string;
  summary?: string; excerpt?: string; body?: string;
  published_at?: string; publishedAt?: string;
  category?: { slug?: string; name?: string } | string
  keywords?: string[]
}

const allArticles = ref<Article[]>([])

const paths = [
  { value: 'all', label: '全部文章' },
  { value: 'intern', label: '实习' },
  { value: 'resident', label: '规培' },
  { value: 'advancing', label: '住院医进阶' },
  { value: 'attending', label: '主治医师' },
]

const pathLabelMap: Record<string, string> = {
  all: '全部阶段', intern: '实习阶段', resident: '规培阶段',
  advancing: '住院医进阶', attending: '主治医师',
}

const topicMap: Record<string, Topic[]> = {
  intern: [
    { title: '病历书写入门', desc: '从首次病程到出院小结', icon: '📝', color: '#377DA8', keywords: ['病程','病历','书写'] },
    { title: '问诊与查体', desc: '临床基本功训练', icon: '🩺', color: '#5C9A96', keywords: ['问诊','查体'] },
    { title: '常见科室轮转', desc: '内外妇儿的入门地图', icon: '🏥', color: '#9C89B8', keywords: ['轮转'] },
  ],
  resident: [
    { title: '值班与应急', desc: '夜班流程图库', icon: '🚨', color: '#D68D85', keywords: ['值班','急诊'] },
    { title: '处方与合理用药', desc: '常用药速查与禁忌', icon: '💊', color: '#5C9A96', keywords: ['药'] },
    { title: '跟带教沟通', desc: '提问、学习、成长', icon: '💬', color: '#9C89B8', keywords: ['带教','提问'] },
  ],
  advancing: [
    { title: '临床思维训练', desc: '诊断与鉴别诊断', icon: '🧠', color: '#377DA8', keywords: ['思维','鉴别'] },
    { title: '文献阅读方法', desc: '从综述到 RCT 解读', icon: '📖', color: '#9C89B8', keywords: ['文献','RCT','论文'] },
    { title: '医患沟通进阶', desc: '坏消息、投诉、边界', icon: '❤️', color: '#D68D85', keywords: ['沟通','家属','坏消息'] },
  ],
  attending: [
    { title: '科室管理', desc: '从治病到带人', icon: '👥', color: '#173653', keywords: ['交班','信息'] },
    { title: '学术与科研', desc: '从临床到论文', icon: '🔬', color: '#5C9A96', keywords: ['科研','病例'] },
    { title: '自我关怀', desc: '不做燃烧自己的蜡烛', icon: '🌱', color: '#FFC857', keywords: ['情绪','压力','值班'] },
  ],
}

const route = useRoute()
const router = useRouter()
const currentPath = ref('all')
const selectedTopic = computed(() => Object.values(topicMap).flat().find(t => t.title === route.query.topic))
watch(() => route.query.topic, () => { const match = Object.entries(topicMap).find(([, topics]) => topics.some(t => t.title === route.query.topic)); if (match) currentPath.value = match[0] }, { immediate: true })
function selectPath(value: string) { currentPath.value = value; if (route.query.topic) router.replace({ path: '/learn' }) }
const currentTopics = computed(() => currentPath.value === 'all' ? Object.values(topicMap).flat() : (topicMap[currentPath.value] || []))
const currentPathLabel = computed(() => pathLabelMap[currentPath.value] || '')

function extractPrefix(t: string) {
  const m = t.match(/^\[(.+?)\]/)
  return m ? m[1] : '成长'
}
function stripPrefix(t: string) {
  return t.replace(/^\[.+?\]\s*/, '')
}
function tagColor(t: string) {
  const p = extractPrefix(t)
  const map: Record<string, string> = {
    '工具': '#377DA8', '沟通': '#5C9A96', '成长': '#9C89B8',
    '情绪': '#D68D85', '科研': '#FFC857',
  }
  return map[p] || '#377DA8'
}
function formatDate(s?: string) { return s ? s.slice(0, 10) : '' }

function getTopicCount(title: string) {
  const topic = currentTopics.value.find(t => t.title === title)
  if (!topic) return 0
  return allArticles.value.filter(a => topic.keywords.some(k => a.title.includes(k))).length
}

const pathKeywords: Record<string, string[]> = {
  intern: ['实习','第一次','入科','新手上路'],
  resident: ['值班','急诊','规培','常用药','带教'],
  advancing: ['思维','沟通','家属','文献','RCT'],
  attending: ['科研','论文','管理','交班','情绪','压力','年度'],
  all: [],
}

// 学习中心 category 白名单（排除 night-duty-talk 社区独享）
const LEARN_CATEGORIES = ['clinical-flash', 'survival-guide', 'white-growth']
const isLearnArticle = (a: Article) => {
  const c = a.category
  const slug = typeof c === 'object' ? c?.slug : c
  return LEARN_CATEGORIES.includes(slug || '')
}

const recommendedArticles = computed(() => {
  const pool = allArticles.value.filter(isLearnArticle)
  if (selectedTopic.value) return pool.filter(a => selectedTopic.value!.keywords.some(k => a.title.includes(k))).slice(0, 6)
  const kws = pathKeywords[currentPath.value] || []
  if (!kws.length) return pool.slice(0, 9)
  const pathTitleMap: Record<string, string[]> = {
    intern: ['[成长]'], resident: ['[工具]','[沟通]'],
    advancing: ['[沟通]','[科研]'], attending: ['[情绪]','[科研]','[成长]'],
  }
  const prefixes = pathTitleMap[currentPath.value] || []
  const result = pool.filter(a =>
    kws.some(k => a.title.includes(k)) ||
    prefixes.some(p => a.title.startsWith(p))
  )
  return result.slice(0, 6)
})

onMounted(async () => {
  try {
    const data: any = await api.get('/public/articles', { params: { page_size: 36 } })
    const raw = Array.isArray(data) ? data : (data?.items || [])
    // 只保留学习相关 category
    allArticles.value = raw.filter((a: any) => {
      const c = a.category
      const slug = typeof c === 'object' ? c?.slug : c
      return LEARN_CATEGORIES.includes(slug || '')
    })
  } catch { /* 静默 */ }
})
</script>

<style lang="scss" scoped>
.learn-page { padding: 48px 0; }
.page-header { text-align: center; margin-bottom: 40px; }
.page-header h1 { margin: 0 0 8px; font-size: 32px; color: var(--midnight-blue); letter-spacing: -0.5px; }
.page-header p { margin: 0; color: var(--text-secondary); }

.path-tabs {
  display: flex; justify-content: center; gap: 8px; margin-bottom: 36px; flex-wrap: wrap;
  button {
    background: var(--bg-card); color: var(--text-secondary);
    border: 1px solid var(--border); padding: 10px 24px; font-size: 14px;
    border-radius: var(--radius-md); font-weight: 500;
    &:hover { background: #edf3f6; color: var(--midnight-blue); }
    &.active { background: var(--navy); color: white; border-color: var(--navy); font-weight: 600; }
  }
}

.topic-grid {
  display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 20px;
}
.topic-card {
  padding: 24px; transition: all 0.2s; text-decoration: none; color: inherit;
  border-top: 3px solid transparent;
  &:hover { transform: translateY(-2px); box-shadow: var(--shadow-lg); text-decoration: none; }
  .topic-icon {
    width: 44px; height: 44px; border-radius: var(--radius-md);
    display: flex; align-items: center; justify-content: center;
    font-size: 22px; margin-bottom: 12px;
  }
  h3 { margin: 0 0 8px; font-size: 16px; color: var(--midnight-blue); }
  p { margin: 0 0 12px; font-size: 13px; color: var(--text-secondary); }
  .topic-count { font-size: 12px; color: var(--medical-blue); font-weight: 500; }
}

.recommend-section { margin-top: 56px; }
.recommend-section h2 {
  font-size: 22px; font-weight: 700; color: var(--navy);
  margin: 0 0 24px; letter-spacing: -0.3px;
}
.recommend-grid {
  display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 20px;
}
.rec-card {
  padding: 22px; text-decoration: none; color: inherit;
  transition: all 0.2s;
  &:hover { transform: translateY(-2px); box-shadow: var(--shadow-lg); text-decoration: none; }
  .rec-tag {
    display: inline-block; font-size: 11px; font-weight: 500;
    color: white; padding: 2px 10px; border-radius: 100px; margin-bottom: 10px;
  }
  h3 { margin: 0 0 8px; font-size: 15px; color: var(--navy); line-height: 1.4; }
  .rec-summary { font-size: 13px; color: var(--text-secondary); margin: 0 0 10px; min-height: 34px; }
  .rec-date { font-size: 12px; color: var(--text-muted); }
}

.hint-box {
  text-align: center; padding: 20px; margin-top: 48px;
  background: var(--fog-blue-gray);
  p { margin: 0; color: var(--midnight-blue); font-size: 14px; }
}
</style>
