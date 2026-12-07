<template>
  <div class="home">
    <!-- Hero 区 -->
    <section class="hero">
      <div class="hero-circles"></div>
      <div class="hero-inner container">
        <div class="hero-copy">
          <div class="eyebrow">青年医生综合成长平台</div>
          <h1>
            让临床工作<span>多一份从容</span>
          </h1>
          <p class="hero-subtitle">临床工具 · 白衣学习 · 成长陪伴 · 同行社区</p>
          <div class="hero-actions">
            <router-link to="/tools" class="btn-primary">🧰 找工具 →</router-link>
            <router-link to="/learn" class="btn-outline-dark">📚 开始学习</router-link>
          </div>
        </div>
        <div class="hero-art">
          <div class="hero-card">
            <div class="hc-ring">
              <span class="hc-num">24/7</span>
            </div>
            <p class="hc-tagline">白袍的第三值班室</p>
            <div class="hc-stats">
              <span>临床学习资料</span>
              <span>多专科资源入口</span>
            </div>
            <div class="hc-cta">
              <router-link to="/about">认识白小袍 →</router-link>
            </div>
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

    <section class="container section"><h2 class="section-title">从这里开始</h2><div class="service-grid"><router-link to="/about" class="service-card card"><h3>认识白小袍</h3><p>了解品牌、六大栏目与服务边界。</p></router-link><router-link to="/help" class="service-card card"><h3>新用户指南</h3><p>资源查找、引用、投稿与纠错。</p></router-link><router-link to="/learn" class="service-card card"><h3>选择学习阶段</h3><p>从一个学习问题开始。</p></router-link><router-link to="/grow" class="service-card card"><h3>建立成长计划</h3><p>把方向拆成可以执行的行动。</p></router-link></div></section>
    <!-- 快捷入口 -->
    <section class="container section">
      <h2 class="section-title">🚀 快捷入口</h2>
      <div v-if="quickstarts.length" class="quick-grid">
        <router-link v-for="q in quickstarts" :key="q.id" :to="`/tools/${q.id}`" class="quick-card card">
          <span class="qc-icon">⚡</span>
          <div class="qc-body">
            <span class="qc-title">{{ q.title }}</span>
            <span v-if="q.subtitle" class="qc-sub">{{ q.subtitle }}</span>
            <div v-if="q.keywords?.length" class="qc-tags">
              <span v-for="k in q.keywords.slice(0,3)" :key="k" class="qc-tag">{{ k }}</span>
            </div>
          </div>
        </router-link>
      </div>
      <div v-else class="empty-hint">暂无可展示的快捷资源，可前往工具库查找。</div>
    </section>

    <!-- 热门科室 -->
    <section v-if="departments.length" class="container section">
      <h2 class="section-title">🏥 热门科室</h2>
      <div class="dept-grid">
        <router-link v-for="d in departments" :key="d.id" :to="`/tools?dept=${d.slug}`" class="dept-card card">
          <span class="dept-icon">🏥</span>
          <div class="dept-info">
            <h3>{{ d.name }}</h3>
            <p v-if="d.description">{{ d.description }}</p>
          </div>
          <span v-if="d.template_count" class="dept-count">{{ d.template_count }} 份</span>
        </router-link>
      </div>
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
          <p class="article-desc">{{ a.summary || a.excerpt || '点击查看全文' }}</p>
          <div v-if="a.keywords?.length" class="article-tags">
            <span v-for="k in a.keywords.slice(0,3)" :key="k" class="article-tag">{{ k }}</span>
          </div>
          <div class="article-meta">
            <span v-if="a.author_name || a.author?.name">✍️ {{ a.author_name || a.author?.name }}</span>
            <span>📅 {{ formatDate(a.published_at) }}</span>
          </div>
        </router-link>
      </div>
      <EmptyState
        v-else
        icon="📝"
        title="文章正在路上"
        subtitle="公开文章以实际审核及发布结果为准"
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

interface Quickstart { id: string; title: string; subtitle?: string; keywords?: string[]; source_url?: string }
interface Article { id: string; title: string; summary?: string; excerpt?: string; category?: { name?: string }; category_name?: string; column_name?: string; published_at?: string; author_name?: string; author?: { name?: string }; keywords?: string[] }
interface Department { id: string; name: string; slug: string; description?: string; template_count?: number; icon?: string }

const services = [
  { icon: '🧰', title: '临床工具库', desc: '模板、速查、句库一站式检索', path: '/tools' },
  { icon: '📚', title: '白衣学习', desc: '实习规培主治医师的学习路径', path: '/learn' },
  { icon: '🌱', title: '成长中心', desc: '从医学生到主治的成长图谱', path: '/grow' },
  { icon: '👥', title: '同行社区', desc: '白袍之间的匿名交流与投稿', path: '/community' },
]

const quickstarts = ref<Quickstart[]>([])
const articles = ref<Article[]>([])
const departments = ref<Department[]>([])

async function loadData() {
  try {
    const data: any = await api.get('/public/quickstart')
    quickstarts.value = Array.isArray(data) ? data : (data?.items || [])
  } catch { /* 静默 */ }

  try {
    const data: any = await api.get('/public/articles', { params: { page_size: 6 } })
    articles.value = Array.isArray(data) ? data : (data?.items || [])
  } catch { /* 静默 */ }

  try {
    const data: any = await api.get('/public/departments')
    departments.value = Array.isArray(data) ? data.slice(0, 8) : []
  } catch { /* 静默 */ }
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

/* Hero — 设计稿对齐 */
.hero {
  position: relative; overflow: hidden;
  background: var(--navy);
  color: #f6f9fc;
  border-radius: var(--radius-xl);
  min-height: 305px;
  padding: 38px 44px;
  margin-bottom: 48px;
}
.hero-circles {
  position: absolute;
  right: -95px; top: -180px;
  width: 510px; height: 510px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 50%;
  box-shadow:
    0 0 0 54px rgba(255, 255, 255, 0.025),
    0 0 0 108px rgba(255, 255, 255, 0.02);
  pointer-events: none;
}
.hero-inner {
  position: relative;
  display: grid;
  grid-template-columns: 1.5fr 1fr;
  gap: 30px;
  align-items: center;
  padding: 0 !important;
  max-width: none !important;
}
.hero-copy { position: relative; }
.eyebrow {
  letter-spacing: 1.5px;
  font-weight: 700;
  font-size: 12px;
  color: var(--gold);
  margin-bottom: 10px;
}
.hero h1 {
  font-size: clamp(30px, 3.2vw, 49px);
  color: white;
  font-weight: 800;
  line-height: 1.32;
  letter-spacing: -1.8px;
  margin: 0 0 14px;
  span {
    display: block;
    font-size: 0.76em;
    font-weight: 600;
    color: rgba(246, 249, 252, 0.8);
  }
}
.hero-subtitle {
  font-size: 16px;
  opacity: 0.75;
  margin: 0 0 28px;
  color: #cddae2;
}
.hero-actions { display: flex; gap: 12px; }
.btn-outline-dark {
  display: inline-flex; align-items: center; gap: 8px;
  border: 1px solid rgba(255,255,255,0.25);
  background: transparent;
  color: white;
  padding: 10px 17px; min-height: 44px;
  border-radius: var(--radius-md);
  font-weight: 700; font-size: 14px;
  text-decoration: none;
  transition: all 0.2s;
  &:hover { background: rgba(255,255,255,0.1); text-decoration: none; }
}

.hero-art { position: relative; display: flex; justify-content: center; }
.hero-card {
  background: rgba(255, 255, 255, 0.08);
  border-radius: var(--radius-xl);
  padding: 28px 32px;
  text-align: center;
  backdrop-filter: blur(8px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  box-shadow: 0 14px 45px rgba(0, 0, 0, 0.25);
  min-width: 200px;
}
/* Hero card 丰富化 */
.hero-card p { margin: 0; font-size: 14px; margin-top: 10px; }
.hc-tagline { opacity: 0.85; font-size: 15px; font-weight: 500; }
.hc-cta { margin-top: 16px; padding-top: 14px; border-top: 1px solid rgba(255,255,255,0.15); }
.hc-cta a { color: var(--gold); font-size: 13px; font-weight: 600; text-decoration: none; }
.hc-cta a:hover { text-decoration: underline; }

.hc-ring {
  width: 96px; height: 96px;
  border: 2px solid var(--gold);
  border-radius: 50%;
  margin: 0 auto;
  display: flex; align-items: center; justify-content: center;
  box-shadow: 0 0 30px rgba(255, 200, 87, 0.25);
  .hc-num { font-size: 26px; font-weight: 800; color: var(--gold); letter-spacing: -1px; }
}
.hc-stats {
  margin-top: 14px; padding-top: 14px;
  border-top: 1px solid rgba(255, 255, 255, 0.15);
  font-size: 12px; color: rgba(255, 255, 255, 0.7);
  display: flex; justify-content: center; gap: 16px;
}

@media (max-width: 720px) {
  .hero { padding: 28px 20px; border-radius: 16px; }
  .hero-inner { grid-template-columns: 1fr; gap: 24px; }
  .hero-circles { width: 300px; height: 300px; right: -100px; top: -120px; }
  .hero-art { order: -1; }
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

/* 快捷入口 — 丰富化 */
.quick-grid {
  display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 16px;
}
.quick-card {
  padding: 20px 22px; display: flex; gap: 14px;
  text-decoration: none; color: inherit; transition: all 0.2s;
  align-items: flex-start;
  &:hover { box-shadow: var(--shadow-md); transform: translateY(-2px); text-decoration: none; }
  .qc-icon { font-size: 26px; flex-shrink: 0; }
  .qc-body { display: flex; flex-direction: column; gap: 4px; flex: 1; }
  .qc-title { font-weight: 600; font-size: 14px; color: var(--midnight-blue); }
  .qc-sub { font-size: 12px; color: var(--text-secondary); }
  .qc-tags { display: flex; flex-wrap: wrap; gap: 4px; margin-top: 4px; }
  .qc-tag {
    font-size: 11px; color: var(--medical-blue); background: var(--fog-blue-gray);
    padding: 1px 8px; border-radius: 100px;
  }
}

/* 文章 — 丰富化 */
.article-grid {
  display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 20px;
}
.article-card {
  padding: 22px 22px; text-decoration: none; color: inherit;
  border-top: 3px solid var(--medical-blue);
  transition: all 0.2s;
  display: flex; flex-direction: column;
  &:hover { transform: translateY(-2px); box-shadow: var(--shadow-lg); text-decoration: none; }
  .article-badge {
    display: inline-block; font-size: 11px; font-weight: 500;
    background: var(--fog-blue-gray); color: var(--midnight-blue);
    padding: 2px 10px; border-radius: 100px; margin-bottom: 10px; align-self: flex-start;
  }
  h3 { margin: 4px 0 10px; font-size: 16px; color: var(--midnight-blue); line-height: 1.4; }
  .article-desc { font-size: 13px; color: var(--text-secondary); margin: 0 0 12px; flex: 1; }
  .article-tags { display: flex; flex-wrap: wrap; gap: 4px; margin-bottom: 10px; }
  .article-tag {
    font-size: 11px; color: var(--medical-blue); background: var(--fog-blue-gray);
    padding: 1px 8px; border-radius: 100px;
  }
  .article-meta {
    display: flex; align-items: center; gap: 14px; font-size: 12px;
    color: var(--text-muted); border-top: 1px solid var(--border); padding-top: 10px;
  }
}

/* 热门科室 */
.dept-grid {
  display: grid; grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); gap: 14px;
}
.dept-card {
  padding: 18px 20px; display: flex; align-items: center; gap: 12px;
  text-decoration: none; color: inherit; transition: all 0.2s;
  border: 1px solid var(--border); border-radius: var(--radius-md);
  &:hover { transform: translateY(-2px); box-shadow: var(--shadow-md); text-decoration: none; border-color: var(--medical-blue); }
  .dept-icon { font-size: 22px; }
  .dept-info { flex: 1; min-width: 0; }
  .dept-info h3 { margin: 0; font-size: 14px; color: var(--midnight-blue); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .dept-info p { margin: 2px 0 0; font-size: 12px; color: var(--text-secondary); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .dept-count { font-size: 12px; color: var(--medical-blue); font-weight: 600; flex-shrink: 0; }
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
