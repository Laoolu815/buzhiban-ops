<template>
  <div class="home">
    <!-- Hero 区 -->
    <section class="hero">
      <div class="container hero-inner">
        <div class="hero-left">
          <div class="brand-hero">
            <span class="brand-mark">☾</span>
            <span class="brand-text">今晚不值班</span>
          </div>
          <h1 class="hero-title">让临床工作多一份从容</h1>
          <p class="hero-subtitle">临床工具 · 白衣学习 · 成长陪伴 · 同行社区</p>
          <div class="hero-actions">
            <router-link to="/tools" class="btn-primary">找工具 →</router-link>
            <router-link to="/learn" class="btn-outline">开始学习</router-link>
          </div>
        </div>
        <div class="hero-right">
          <div class="hero-card">
            <div class="hc-ring">
              <span class="hc-num">24/7</span>
            </div>
            <p>白袍的第三值班室</p>
          </div>
        </div>
      </div>
    </section>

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
        <div v-for="a in articles" :key="a.id" class="article-card card">
          <h3>{{ a.title }}</h3>
          <p class="article-desc">{{ a.summary || a.excerpt || '暂无摘要' }}</p>
          <div class="article-meta">
            <span class="tag">{{ a.category?.name || a.category_name || a.column_name || '专栏' }}</span>
            <span class="article-date">{{ formatDate(a.published_at) }}</span>
          </div>
        </div>
      </div>
      <div v-else class="empty-hint">暂无已发布文章</div>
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

/* Hero */
.hero {
  background: linear-gradient(135deg, var(--midnight-blue) 0%, var(--medical-blue) 100%);
  color: white;
  border-radius: 0 0 var(--radius-xl) var(--radius-xl);
  padding: 64px 0;
  margin-bottom: 48px;
}
.hero-inner {
  display: flex; align-items: center; gap: 48px;
}
.hero-left { flex: 1; }
.brand-hero {
  display: flex; align-items: center; gap: 12px; margin-bottom: 24px;
  font-size: 18px; font-weight: 600;
  .brand-mark {
    width: 40px; height: 40px; background: var(--warm-yellow); color: var(--midnight-blue);
    border-radius: 10px; display: flex; align-items: center; justify-content: center; font-size: 22px;
  }
}
.hero-title { font-size: 44px; margin: 0 0 16px; font-weight: 700; }
.hero-subtitle { font-size: 18px; opacity: 0.85; margin-bottom: 32px; }
.hero-actions { display: flex; gap: 16px; }
.btn-primary {
  display: inline-block; padding: 12px 28px; background: var(--warm-yellow); color: var(--midnight-blue);
  border-radius: var(--radius-sm); font-weight: 600; text-decoration: none;
  &:hover { opacity: 0.9; text-decoration: none; }
}
.btn-outline {
  display: inline-block; padding: 12px 28px; background: transparent; border: 1px solid rgba(255,255,255,0.6);
  color: white; border-radius: var(--radius-sm); text-decoration: none;
  &:hover { background: rgba(255,255,255,0.15); text-decoration: none; }
}
.hero-right { flex-shrink: 0; }
.hero-card {
  background: rgba(255,255,255,0.1); border-radius: var(--radius-lg);
  padding: 32px 40px; text-align: center; backdrop-filter: blur(6px);
  .hc-ring {
    width: 120px; height: 120px; border: 3px solid var(--warm-yellow); border-radius: 50%;
    margin: 0 auto 16px; display: flex; align-items: center; justify-content: center;
    .hc-num { font-size: 32px; font-weight: 700; color: var(--warm-yellow); }
  }
  p { margin: 0; opacity: 0.9; }
}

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
  display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 20px;
}
.article-card {
  padding: 20px;
  h3 { margin: 0 0 12px; font-size: 16px; color: var(--midnight-blue); line-height: 1.4; }
  .article-desc { font-size: 13px; color: var(--text-secondary); margin: 0 0 16px; min-height: 40px; }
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
