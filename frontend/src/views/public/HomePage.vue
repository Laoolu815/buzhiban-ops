<template>
  <div class="home">
    <!-- Hero 区（设计稿复刻） -->
    <section class="hero">
      <div class="hero-circles"></div>
      <div class="hero-inner container">
        <div class="hero-copy">
          <div class="eyebrow">YOUNG DOCTORS · 青年医生综合成长平台</div>
          <h1>让临床工作 <span>多一份从容</span><br>让白袍生活少一份孤独</h1>
          <p class="hero-subtitle">从临床实用工具、循证学习到职业成长，陪伴白袍生活的每一个阶段。</p>
          <div class="hero-actions">
            <router-link to="/tools" class="btn-hero-primary">🔍 查找临床工具</router-link>
            <router-link to="/learn" class="btn-hero-outline">📚 探索学习中心</router-link>
          </div>
        </div>
        <div class="hero-art">
          <div class="avatar-card">
            <div class="avatar-frame">
              <div class="avatar-bg">🌙 ✨</div>
              <div class="avatar-face">🧑‍⚕️</div>
            </div>
            <p class="avatar-slogan">今晚不值斑 · 白小袍愿你的呼叫器安静如鸡</p>
          </div>
        </div>
      </div>
    </section>

    <!-- 搜索条（设计稿复刻） -->
    <section class="hero-search container">
      <div class="search-bar">
        <span class="search-icon">🔍</span>
        <input
          v-model="searchKeyword"
          type="text"
          placeholder="输入科室、病种、病历模板或学习主题"
          @keyup.enter="goSearch"
        />
        <button class="search-btn" @click="goSearch">搜索</button>
      </div>
    </section>

    <!-- 四大服务中心（设计稿复刻：编号 + CENTER + 底部彩线 + 进入中心） -->
    <section class="container services">
      <h2 class="section-title">四大服务中心</h2>
      <p class="section-sub">从工作、学习到职业成长与同行陪伴</p>
      <div class="center-grid">
        <router-link
          v-for="(s, i) in services"
          :key="s.path"
          :to="s.path"
          class="center-card"
          :style="{ '--accent': s.accent }"
        >
          <div class="c-icon">{{ s.icon }}</div>
          <div class="c-head">
            <span class="c-num">{{ String(i + 1).padStart(2, '0') }}</span>
            <span class="c-label">CENTER</span>
          </div>
          <h3 class="c-title">{{ s.title }}</h3>
          <p class="c-keywords">{{ s.keywords }}</p>
          <div class="c-cta">进入中心 →</div>
          <div class="c-accent-line"></div>
        </router-link>
      </div>
    </section>

    <!-- 双栏：临床常用入口 / 从这里开始（设计稿复刻） -->
    <section class="container section dual-panel">
      <!-- 左：临床常用入口 -->
      <div class="panel-left">
        <h2 class="section-title">🚀 临床常用入口</h2>
        <div v-if="quickstarts.length" class="quick-stack">
          <router-link
            v-for="q in quickstarts"
            :key="q.id"
            :to="`/tools/${q.id}`"
            class="quick-row card"
          >
            <span class="qr-icon">⚡</span>
            <div class="qr-body">
              <span class="qr-title">{{ q.title }}</span>
              <span v-if="q.subtitle" class="qr-sub">{{ q.subtitle }}</span>
            </div>
            <span class="qr-arrow">→</span>
          </router-link>
        </div>
      </div>

      <!-- 右：从这里开始 -->
      <div class="panel-right">
        <h2 class="section-title">🎯 从这里开始</h2>
        <div class="begin-list">
          <router-link to="/about" class="begin-item">
            <span class="bi-num">01</span>
            <div class="bi-body"><h4>认识白小袍</h4><p>了解品牌、六大栏目与服务边界。</p></div>
          </router-link>
          <router-link to="/help" class="begin-item">
            <span class="bi-num">02</span>
            <div class="bi-body"><h4>新用户指南</h4><p>资源查找、引用、投稿与纠错。</p></div>
          </router-link>
          <router-link to="/learn" class="begin-item">
            <span class="bi-num">03</span>
            <div class="bi-body"><h4>选择学习阶段</h4><p>从一个学习问题开始。</p></div>
          </router-link>
          <router-link to="/grow" class="begin-item">
            <span class="bi-num">04</span>
            <div class="bi-body"><h4>建立成长计划</h4><p>把方向拆成可以执行的行动。</p></div>
          </router-link>
        </div>
      </div>
    </section>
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
          <span v-if="(d.template_count ?? d.templateCount) || (d.resource_count ?? d.resourceCount)" class="dept-count">
            {{ (d.template_count ?? d.templateCount) || 0 }} 份
          </span>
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
interface Article {
  id: string; title: string;
  summary?: string; excerpt?: string;
  category?: { name?: string }; category_name?: string; column_name?: string;
  kind?: string;
  published_at?: string;
  author_name?: string; author?: { name?: string };
  keywords?: string[]
}
interface Department {
  id: string; name: string; slug: string; description?: string;
  template_count?: number; templateCount?: number; // 后端 camelCase
  resource_count?: number; resourceCount?: number;
  icon?: string
}

const services = [
  { icon: '🧰', title: '临床工具库', keywords: '模板 · 速查 · 句库', path: '/tools', accent: '#377DA8' },
  { icon: '📚', title: '白衣学习中心', keywords: '专科 · 循证 · 路径', path: '/learn', accent: '#5C9A96' },
  { icon: '🌱', title: '青年医生成长中心', keywords: '科研 · 能力 · 职业', path: '/grow', accent: '#9C89B8' },
  { icon: '👥', title: '白袍同行社区', keywords: '故事 · 投稿 · 共创', path: '/community', accent: '#D68D85' },
]

const quickstarts = ref<Quickstart[]>([])
const articles = ref<Article[]>([])
const departments = ref<Department[]>([])
const searchKeyword = ref('')

function goSearch() {
  const kw = searchKeyword.value.trim()
  if (!kw) return
  window.location.href = `/tools?keyword=${encodeURIComponent(kw)}`
}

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
.home { padding-top: 24px; }
.section { margin-top: 72px; }
.section-title {
  font-size: 22px; font-weight: 700;
  color: var(--midnight-blue);
  margin: 0 0 6px;
  letter-spacing: -0.3px;
  display: flex; align-items: center; gap: 10px;
  &::before {
    content: ''; display: inline-block;
    width: 4px; height: 22px; border-radius: 2px;
    background: var(--gold); flex-shrink: 0;
  }
}
.section-sub { font-size: 13px; color: var(--text-secondary); margin: 0 0 28px; padding-left: 14px; }

/* ===== Hero（设计稿复刻） ===== */
.hero {
  position: relative; overflow: hidden;
  background: var(--navy);
  color: #f6f9fc;
  border-radius: var(--radius-xl);
  padding: 64px 56px;
  margin-bottom: 0;
}
.hero-circles {
  position: absolute;
  right: -120px; top: -200px;
  width: 560px; height: 560px;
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
  grid-template-columns: 1.2fr 1fr;
  gap: 56px;
  align-items: center;
  padding: 0 !important;
  max-width: none !important;
}
.eyebrow {
  letter-spacing: 1.5px;
  font-weight: 700;
  font-size: 12px;
  color: var(--gold);
  margin-bottom: 16px;
  text-transform: uppercase;
}
.hero h1 {
  font-size: clamp(30px, 3.4vw, 46px);
  color: white;
  font-weight: 800;
  line-height: 1.3;
  letter-spacing: -1.5px;
  margin: 0 0 18px;
  span {
    color: var(--gold);
    font-size: 0.88em;
    font-weight: 700;
  }
}
.hero-subtitle {
  font-size: 15px;
  opacity: 0.78;
  margin: 0 0 32px;
  color: #cddae2;
  line-height: 1.75;
  max-width: 520px;
}
.hero-actions { display: flex; gap: 12px; flex-wrap: wrap; }
.btn-hero-primary {
  display: inline-flex; align-items: center; gap: 8px;
  background: var(--gold); color: var(--navy);
  border: 1px solid var(--gold);
  padding: 12px 20px;
  border-radius: var(--radius-md);
  font-weight: 700; font-size: 14px;
  text-decoration: none;
  transition: all 0.2s;
  &:hover { transform: translateY(-1px); filter: brightness(0.97); text-decoration: none; }
}
.btn-hero-outline {
  display: inline-flex; align-items: center; gap: 8px;
  border: 1px solid rgba(255,255,255,0.35);
  background: transparent;
  color: white;
  padding: 12px 20px;
  border-radius: var(--radius-md);
  font-weight: 700; font-size: 14px;
  text-decoration: none;
  transition: all 0.2s;
  &:hover { background: rgba(255,255,255,0.1); text-decoration: none; }
}

/* 白小袍插画卡 */
.hero-art { display: flex; justify-content: center; align-items: center; }
.avatar-card {
  background: var(--warm-paper);
  border-radius: var(--radius-xl);
  padding: 36px 28px 26px;
  text-align: center;
  box-shadow: 0 14px 45px rgba(0, 0, 0, 0.28);
  max-width: 300px;
  width: 100%;
}
.avatar-frame {
  position: relative;
  width: 170px; height: 170px;
  margin: 0 auto 18px;
  border-radius: 50%;
  overflow: hidden;
  background: var(--navy);
  display: flex; align-items: center; justify-content: center;
}
.avatar-bg { position: absolute; inset: 0; font-size: 44px; display: flex; align-items: center; justify-content: center; opacity: 0.5; }
.avatar-face { font-size: 86px; position: relative; z-index: 1; }
.avatar-slogan {
  margin: 0;
  font-size: 12.5px;
  color: var(--midnight-blue);
  font-weight: 500;
  line-height: 1.65;
}

/* ===== 搜索条 ===== */
.hero-search { margin-bottom: 0; margin-top: 28px; }
.search-bar {
  display: flex; align-items: stretch; gap: 0;
  background: white;
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-sm);
  padding: 0;
  overflow: hidden;
  transition: border-color 0.2s, box-shadow 0.2s;
}
.search-bar:focus-within { border-color: var(--gold); box-shadow: 0 0 0 3px rgba(255,200,87,0.2); }
.search-icon { padding: 0 16px; font-size: 16px; color: var(--text-muted); display: flex; align-items: center; }
.search-bar input {
  flex: 1;
  border: none; outline: none;
  padding: 16px 12px;
  font-size: 15px;
  background: transparent;
  box-shadow: none;
  min-height: 40px;
}
.search-bar input:focus { box-shadow: none; }
.search-btn {
  background: var(--gold);
  color: var(--navy);
  font-weight: 700;
  padding: 0 24px;
  height: 40px;
  border-radius: var(--radius-md);
  font-size: 14px;
  flex-shrink: 0;
  transition: all 0.15s;
}
.search-btn:hover { filter: brightness(0.95); }

/* ===== 四大服务中心（编号 + CENTER + 底部彩线） ===== */
.services { margin-top: 48px; }
.center-grid {
  display: grid; grid-template-columns: repeat(4, 1fr); gap: 20px;
}
.center-card {
  position: relative;
  padding: 36px 28px 32px;
  background: white;
  border-radius: var(--radius-lg);
  border: 1px solid var(--border);
  text-decoration: none; color: inherit;
  transition: all 0.2s;
  overflow: hidden;
  text-align: left;
  &:hover { transform: translateY(-3px); box-shadow: var(--shadow-lg); text-decoration: none; border-color: var(--accent); }
}
.c-icon { font-size: 42px; margin-bottom: 14px; line-height: 1; }
.c-head { display: flex; align-items: baseline; gap: 6px; margin-bottom: 14px; }
.c-num { font-size: 12px; font-weight: 700; color: var(--text-muted); letter-spacing: -0.3px; }
.c-label { font-size: 10px; font-weight: 700; color: var(--accent); letter-spacing: 1px; }
.c-title { margin: 0 0 6px; font-size: 18px; color: var(--midnight-blue); font-weight: 700; }
.c-keywords { margin: 0 0 22px; font-size: 13px; color: var(--text-secondary); }
.c-cta { font-size: 13px; font-weight: 600; color: var(--midnight-blue); }
.c-accent-line {
  position: absolute; bottom: 0; left: 0; right: 0;
  height: 3px; background: var(--accent);
  transform: scaleX(0); transform-origin: left;
  transition: transform 0.25s ease;
}
.center-card:hover .c-accent-line { transform: scaleX(1); }

/* ===== 双栏：临床常用入口 / 从这里开始 ===== */
.dual-panel {
  display: grid; grid-template-columns: 1.2fr 1fr; gap: 36px;
  align-items: start;
}
.quick-stack { display: flex; flex-direction: column; gap: 12px; }
.quick-row {
  display: flex; align-items: center; gap: 14px;
  padding: 16px 20px;
  text-decoration: none; color: inherit;
  transition: all 0.2s;
  border-radius: var(--radius-lg);
  &:hover { transform: translateX(4px); box-shadow: var(--shadow-md); text-decoration: none; border-color: var(--medical-blue); }
}
.qr-icon { font-size: 22px; flex-shrink: 0; }
.qr-body { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
.qr-title { font-weight: 600; font-size: 14px; color: var(--midnight-blue); }
.qr-sub { font-size: 12px; color: var(--text-secondary); }
.qr-arrow { color: var(--text-muted); font-weight: 600; flex-shrink: 0; }

/* 从这里开始 — 编号列表 */
.begin-list { display: flex; flex-direction: column; gap: 0; }
.begin-item {
  display: flex; gap: 16px;
  padding: 18px 4px;
  border-bottom: 1px solid var(--border);
  text-decoration: none; color: inherit;
  transition: all 0.15s;
  &:last-child { border-bottom: none; }
  &:hover { text-decoration: none; }
  &:hover .bi-num { color: var(--gold); }
  &:hover h4 { color: var(--medical-blue); }
}
.bi-num {
  font-size: 18px; font-weight: 800;
  color: var(--fog-blue-gray);
  line-height: 1; flex-shrink: 0;
  padding-top: 2px;
  transition: color 0.15s;
}
.bi-body h4 {
  margin: 0 0 4px; font-size: 15px; color: var(--midnight-blue); font-weight: 700;
  transition: color 0.15s;
}
.bi-body p { margin: 0; font-size: 13px; color: var(--text-secondary); }

/* ===== 快捷入口（保留，位于下方） ===== */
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

/* ===== 文章 / 科室（保留） ===== */
.article-grid {
  display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: 20px;
}
.article-card {
  padding: 24px 24px; text-decoration: none; color: inherit;
  border-top: 3px solid var(--medical-blue);
  transition: all 0.2s;
  display: flex; flex-direction: column;
  min-height: 200px;
  &:hover { transform: translateY(-2px); box-shadow: var(--shadow-lg); text-decoration: none; }
  .article-badge {
    display: inline-block; font-size: 11px; font-weight: 500;
    background: var(--fog-blue-gray); color: var(--midnight-blue);
    padding: 2px 10px; border-radius: 100px; margin-bottom: 12px; align-self: flex-start;
  }
  h3 { margin: 4px 0 12px; font-size: 16px; color: var(--midnight-blue); line-height: 1.45; }
  .article-desc { font-size: 13px; color: var(--text-secondary); margin: 0 0 14px; flex: 1; line-height: 1.6; }
  .article-tags { display: flex; flex-wrap: wrap; gap: 4px; margin-bottom: 12px; }
  .article-tag {
    font-size: 11px; color: var(--medical-blue); background: var(--fog-blue-gray);
    padding: 1px 8px; border-radius: 100px;
  }
  .article-meta {
    display: flex; align-items: center; gap: 14px; font-size: 12px;
    color: var(--text-muted); border-top: 1px solid var(--border); padding-top: 12px;
  }
}
.dept-grid {
  display: grid; grid-template-columns: repeat(auto-fill, minmax(190px, 1fr)); gap: 16px;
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
.empty-hint { text-align: center; padding: 48px; color: var(--text-muted); }

/* ===== 品牌 slogan ===== */
.brand-block {
  background: var(--fog-blue-gray);
  padding: 48px 0;
  margin-top: 80px;
  text-align: center;
  .brand-slogan { font-size: 22px; color: var(--midnight-blue); font-weight: 600; margin: 0 0 12px; }
  .brand-disclaimer { font-size: 13px; color: var(--text-secondary); margin: 0; }
}

/* ===== 响应式 ===== */
@media (max-width: 900px) {
  .center-grid { grid-template-columns: repeat(2, 1fr); }
  .dual-panel { grid-template-columns: 1fr; }
}
@media (max-width: 720px) {
  .hero { padding: 32px 24px; border-radius: 16px; }
  .hero-inner { grid-template-columns: 1fr; gap: 28px; }
  .hero-circles { width: 300px; height: 300px; right: -100px; top: -120px; }
  .avatar-card { max-width: 240px; }
  .avatar-frame { width: 130px; height: 130px; }
  .avatar-face { font-size: 64px; }
}
@media (max-width: 520px) {
  .center-grid { grid-template-columns: 1fr; }
  .search-bar { flex-wrap: wrap; }
  .search-btn { width: 100%; margin-top: 6px; }
}
</style>
