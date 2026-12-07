<template>
  <div class="home">


    <!-- 四大服务中心 -->
    <section class="container services">
      <div class="service-grid">
        <router-link v-for="s in services" :key="s.path" :to="s.path" class="service-card card">
          <div class="service-icon">{{ s.icon }}</div>
          <h3>{{ s.title }}</h3>
          <p>{{ s.desc }}</p>
        </router-link>
      </div>
    </section>

    <!-- 快捷入口 -->
    <section class="container section">
      <h2 class="section-title">🚀 快捷入口</h2>
      <div v-if="quickstarts.length" class="quick-grid">
        <router-link v-for="q in quickstarts" :key="q.id" :to="`/tools/${q.id}`" class="quick-card card">
          <span class="qc-icon">⚡</span>
          <span class="qc-title">{{ q.title }}</span>
        </router-link>
      </div>
      <div v-else class="empty-hint">快捷入口加载中…</div>
    </section>

    <!-- 最新文章 -->
    <section class="container section">
      <h2 class="section-title">📖 最新文章</h2>
      <div v-if="articles.length" class="article-grid">
        <router-link
          v-for="a in articles" :key="a.id"
          :to="`/learn/article/${a.id}`"
          class="article-card card"
        >
          <span class="article-badge">{{ a.category?.name || a.column_name || '专栏' }}</span>
          <h3>{{ a.title }}</h3>
          <p class="article-desc">{{ a.summary || a.excerpt || '暂无摘要' }}</p>
          <div class="article-meta">
            <span class="article-date">📅 {{ formatDate(a.published_at) }}</span>
          </div>
        </router-link>
      </div>
      <EmptyState
        v-else
        icon="📝"
        title="文章正在路上"
        subtitle="第一期内容已经写好了 36 篇，正在审核中"
        hint="上线后会优先发布临床速查、值班经验和情感随笔"
        action-text="先去看看工具库"
        action-href="/tools"
        action-variant="ghost"
        variant="soft"
        centered
      />
    </section>

    <!-- 品牌 slogan 区 -->
    <section class="brand-block">
      <div class="container">
        <p class="brand-slogan">「让临床工作多一份从容，让白袍生活少一份孤独」</p>
        <p class="brand-disclaimer">模板和速查仅供教学参考框架，诊疗以最新指南、所在医院规范及上级医师意见为准。</p>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import api from '@/api/client'
import EmptyState from '@/components/EmptyState.vue'

interface Quickstart { id: string; title: string }
interface Article { id: string; title: string; summary?: string; excerpt?: string; category?: { name?: string }; category_name?: string; column_name?: string; published_at?: string }

const services = [
  { icon: '🧰', title: '临床工具库', desc: '模板、速查、句库一站式检索', path: '/tools' },
  { icon: '📚', title: '白衣学习', desc: '实习规培主治医师的学习路径', path: '/learn' },
  { icon: '🌱', title: '成长中心', desc: '从医学生到主治的成长图谱', path: '/grow' },
  { icon: '👥', title: '同行社区', desc: '白袍之间的匿名交流与投稿', path: '/community' },
]

const quickstarts = ref<Quickstart[]>([])
const articles = ref<Article[]>([])

async function loadData() {
  try {
    const data: any = await api.get('/public/quickstart')
    quickstarts.value = Array.isArray(data) ? data : (data?.items || data?.quickstarts || [])
  } catch { /* 静默 */ }

  try {
    const data: any = await api.get('/public/articles', { params: { page_size: 6 } })
    articles.value = Array.isArray(data) ? data : (data?.items || data?.articles || [])
  } catch { /* 静默，可能未登录或无权限 */ }
}

function formatDate(s?: string) {
  if (!s) return ''
  return s.slice(0, 10)
}

onMounted(loadData)
</script>

<style lang="scss" scoped>
.home { padding-top: 32px; }
.section { margin-top: 64px; }
.section-title { font-size: 22px; color: var(--midnight-blue); margin-bottom: 24px; }



/* 服务中心 */
.service-grid {
  display: grid; grid-template-columns: repeat(4, 1fr); gap: 20px;
}
.service-card {
  padding: 28px; text-decoration: none; color: inherit; transition: all 0.2s;
  &:hover { transform: translateY(-2px); box-shadow: var(--shadow-lg); text-decoration: none; }
  .service-icon { font-size: 32px; margin-bottom: 12px; }
  h3 { margin: 0 0 8px; font-size: 16px; color: var(--midnight-blue); }
  p { margin: 0; font-size: 13px; color: var(--text-secondary); }
}

/* 快捷入口 */
.quick-grid {
  display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 16px;
}
.quick-card {
  padding: 20px; display: flex; align-items: center; gap: 12px;
  text-decoration: none; color: var(--midnight-blue); transition: all 0.2s;
  &:hover { box-shadow: var(--shadow-md); text-decoration: none; }
  .qc-icon { font-size: 22px; }
  .qc-title { font-weight: 500; font-size: 14px; }
}

/* 文章 */
.article-grid {
  display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 20px;
}
.article-card {
  padding: 20px 22px; text-decoration: none; color: inherit;
  border-top: 3px solid var(--medical-blue);
  transition: all 0.2s;
  &:hover { transform: translateY(-2px); box-shadow: var(--shadow-lg); text-decoration: none; }
  .article-badge {
    display: inline-block; font-size: 11px; font-weight: 500;
    background: var(--fog-blue-gray); color: var(--midnight-blue);
    padding: 2px 10px; border-radius: 100px; margin-bottom: 10px;
  }
  h3 { margin: 4px 0 10px; font-size: 16px; color: var(--midnight-blue); line-height: 1.4; }
  .article-desc { font-size: 13px; color: var(--text-secondary); margin: 0 0 14px; min-height: 38px; }
  .article-meta { display: flex; align-items: center; gap: 12px; font-size: 12px; color: var(--text-muted); }
}

.empty-hint {
  text-align: center; padding: 48px; color: var(--text-muted);
}

/* 品牌 slogan 区 */
.brand-block {
  background: var(--fog-blue-gray);
  padding: 48px 0;
  margin-top: 80px;
  text-align: center;
  .brand-slogan { font-size: 22px; color: var(--midnight-blue); font-weight: 600; margin: 0 0 12px; }
  .brand-disclaimer { font-size: 13px; color: var(--text-secondary); margin: 0; }
}
</style>
