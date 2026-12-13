<template>
  <div class="home">
    <!-- Hero（设计稿复刻） -->
    <section class="hero">
      <div class="hero-copy">
        <span class="eyebrow">YOUNG DOCTORS · 青年医生综合成长平台</span>
        <h1>
          让临床工作<span>多一份从容</span>
          让白袍生活<span>少一份孤独</span>
        </h1>
        <p>38 份临床工具模板 · 19 个科室 · 值班速查 · 白衣学习路径 — 专为规培 / 住院医 / 青年主治医师打造的综合成长平台。</p>
        <div class="actions">
          <router-link to="/tools" class="btn primary">🧰 开始使用工具</router-link>
          <router-link to="/learn" class="btn secondary">📚 进入学习中心</router-link>
        </div>
      </div>
      <div class="hero-art">
        <div class="avatar">🌙 ✨</div>
        <div class="avatar-circle">🧑‍⚕️</div>
        <strong>白小袍</strong>
        <small>今晚不值斑 · 愿你的呼叫器安静如鸡</small>
      </div>
    </section>

    <!-- 搜索 -->
    <div class="searchbox">
      <span class="ico">🔍</span>
      <input v-model="q" @keyup.enter="onSearch" placeholder="搜索工具、模板、科室、文章…" />
      <button class="btn primary" @click="onSearch">搜索</button>
    </div>

    <!-- 四大服务中心 -->
    <div class="section-heading">
      <div>
        <h2>从这里开始</h2>
        <p>临床常用入口 · 四大服务中心</p>
      </div>
    </div>
    <div class="grid4">
      <router-link v-for="s in services" :key="s.to" :to="s.to" class="center" :style="{ '--accent': s.color }">
        <div class="top">
          <div class="symbol">{{ s.icon }}</div>
          <span class="index">{{ s.num }}</span>
        </div>
        <h3>{{ s.title }}</h3>
        <p>{{ s.desc }}</p>
        <div class="go">进入 <span>→</span></div>
      </router-link>
    </div>

    <!-- 双栏 -->
    <div class="columns">
      <!-- 临床常用入口 -->
      <div class="panel">
        <h2>临床常用入口</h2>
        <div class="sub">高频使用 · 免登录复制</div>
        <div v-if="quickstarts.length" class="short-list">
          <router-link v-for="q in quickstarts" :key="q.id" :to="`/tools`" class="resource-short">
            <div class="icon-btn">⚡</div>
            <div>
              <strong>{{ q.title }}</strong>
              <small>{{ q.subtitle || '点击查看详情' }}</small>
            </div>
            <span class="arrow">→</span>
          </router-link>
        </div>
        <div v-else class="empty">
          <p>快速入口加载中…</p>
        </div>
      </div>

      <!-- 从这里开始 -->
      <div class="panel">
        <h2>从这里开始</h2>
        <div class="sub">01 → 04 行动顺序</div>
        <div class="guide-step" v-for="(g, i) in guides" :key="i">
          <div class="stepnum">{{ String(i + 1).padStart(2, '0') }}</div>
          <router-link :to="g.to" class="g-link"><strong>{{ g.title }}</strong></router-link>
        </div>
      </div>
    </div>

    <!-- 科室目录 -->
    <div class="section-heading">
      <div>
        <h2>科室目录</h2>
        <p>19 个科室 · {{ deptCount }} 份模板</p>
      </div>
      <router-link to="/tools" class="muted">全部 →</router-link>
    </div>
    <div class="dept-chips">
      <router-link
        v-for="d in departments"
        :key="d.id"
        :to="`/tools?dept=${d.slug}`"
        class="chip"
      >
        {{ d.name }}<small v-if="d.template_count" class="count">{{ d.template_count }}</small>
      </router-link>
    </div>

    <!-- 最新文章 -->
    <div class="section-heading">
      <div>
        <h2>最新文章</h2>
        <p>值班夜话 · 白衣成长 · 临床快闪</p>
      </div>
      <router-link to="/learn" class="muted">全部 →</router-link>
    </div>
    <div class="feature-grid">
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
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import axios from 'axios'

const q = ref('')
const onSearch = () => {
  const v = q.value.trim()
  if (!v) return
  window.location.href = `/tools?keyword=${encodeURIComponent(v)}`
}

const services = [
  { num: '01', icon: '🧰', title: '临床工具库', desc: '模板 · 速查 · 句库', color: '#377DA8', to: '/tools' },
  { num: '02', icon: '📚', title: '白衣学习中心', desc: '专科 · 循证 · 阶段', color: '#5C9A96', to: '/learn' },
  { num: '03', icon: '🌱', title: '青年医生成长', desc: '科研 · 能力 · 规划', color: '#9C89B8', to: '/grow' },
  { num: '04', icon: '👥', title: '白袍同行社区', desc: '故事 · 投稿 · 互助', color: '#D68D85', to: '/community' },
]

const guides = [
  { title: '浏览临床工具库', to: '/tools' },
  { title: '选择你的学习阶段', to: '/learn' },
  { title: '设定成长目标', to: '/grow' },
  { title: '加入同行社区', to: '/community' },
]

const quickstarts = ref<any[]>([])
const departments = ref<any[]>([])
const articles = ref<any[]>([])
const deptCount = ref(0)

onMounted(async () => {
  const API = import.meta.env.VITE_API_BASE || 'https://buzhiban-ops-backend-production.up.railway.app'
  await Promise.all([
    axios.get(`${API}/api/public/quickstart`).then(r => quickstarts.value = r.data.data || r.data || []).catch(() => {}),
    axios.get(`${API}/api/public/departments`).then(r => {
      departments.value = (r.data.data || r.data || []).slice(0, 12)
      deptCount.value = (r.data.data || r.data || []).reduce((s: number, d: any) => s + (d.template_count || 0), 0)
    }).catch(() => {}),
    axios.get(`${API}/api/public/articles?page_size=6`).then(r => articles.value = r.data.items || r.data.data || r.data || []).catch(() => {}),
  ])
})
</script>

<style lang="scss" scoped>
.home { padding: 0; }

/* === Hero === */
.hero {
  display: grid; grid-template-columns: 1.5fr 1fr; gap: 30px;
  align-items: center; min-height: 305px; padding: 38px 44px;
  border-radius: 24px; background: var(--navy); color: #f6f9fc;
  overflow: hidden; position: relative;
  margin-bottom: 20px;
  &::before {
    content: ''; position: absolute;
    right: -95px; top: -180px; width: 510px; height: 510px;
    border: 1px solid rgba(255,255,255,0.08); border-radius: 50%;
    box-shadow: 0 0 0 54px rgba(255,255,255,0.025), 0 0 0 108px rgba(255,255,255,0.02);
    pointer-events: none;
  }
}
.hero-copy { position: relative; z-index: 1; }
.eyebrow { color: var(--gold); letter-spacing: 1.5px; font-weight: 700; font-size: 12px; margin-bottom: 7px; display: block; }
.hero h1 {
  font-size: clamp(30px, 3.2cqw, 49px);
  color: white; line-height: 1.32; letter-spacing: -1.8px; margin: 0;
}
.hero h1 span {
  display: block; font-size: .76em; font-weight: 600;
  color: #e1ebf1; margin-top: 6px; letter-spacing: -.7px;
}
.hero p { margin-top: 17px; color: #d8e4e9; font-size: 15px; max-width: 560px; line-height: 1.7; }
.actions { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 22px; }
.btn.secondary { color: #fff; background: rgba(255,255,255,0.07); border-color: rgba(255,255,255,0.22); }

/* 右侧插画卡 */
.hero-art {
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  background: var(--paper); border-radius: 20px; min-height: 242px;
  padding: 15px 18px; color: var(--navy); text-align: center; gap: 5px;
  box-shadow: 0 8px 26px rgba(23,54,83,0.15);
  position: relative; z-index: 1;
}
.avatar { font-size: 20px; margin-bottom: 2px; }
.avatar-circle {
  width: 130px; height: 130px; border-radius: 50%;
  background: var(--navy); color: white;
  display: flex; align-items: center; justify-content: center;
  font-size: 68px; box-shadow: 0 6px 16px rgba(23,54,83,0.15);
  margin-bottom: 8px;
}
.hero-art strong { font-size: 17px; color: var(--navy); }
.hero-art small { font-size: 12px; color: var(--muted); max-width: 180px; line-height: 1.5; }

/* === 搜索 === */
.searchbox {
  display: flex; gap: 12px; align-items: center;
  background: white; border: 1px solid var(--line);
  border-radius: 15px; padding: 8px 10px 8px 17px;
  margin: 20px 0 28px; box-shadow: var(--shadow); color: var(--blue);
  .ico { font-size: 18px; }
  input {
    border: 0; outline: 0; min-width: 0; flex: 1; color: var(--ink);
    padding: 10px 0; background: transparent; font-size: 15px; min-height: 40px;
    &::placeholder { color: #82909b; }
  }
  .btn { padding: 10px 20px; }
}

/* === 4 中心 === */
.section-heading {
  display: flex; align-items: flex-end; justify-content: space-between;
  gap: 12px; margin: 26px 0 14px;
  h2 { font-size: 22px; }
  p { font-size: 13px; color: var(--muted); margin-top: 5px; }
  .muted { font-size: 13px; color: var(--muted); text-decoration: none; }
}

.grid4 { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 16px; }
.center {
  display: block; text-align: left; border: 1px solid var(--line);
  border-radius: 18px; background: white; padding: 22px; min-height: 170px;
  position: relative; transition: transform .18s, box-shadow .18s;
  box-shadow: var(--shadow); overflow: hidden; color: inherit; text-decoration: none;
  &:hover { transform: translateY(-3px); box-shadow: 0 12px 25px #17365312; text-decoration: none; }
  .top { display: flex; align-items: center; justify-content: space-between; margin-bottom: 15px; }
  .symbol {
    width: 46px; height: 46px; display: grid; place-items: center;
    border-radius: 13px; color: var(--navy); font-size: 22px;
    background: color-mix(in srgb, var(--accent) 22%, white);
  }
  .index { font-size: 12px; font-weight: 700; color: var(--muted); letter-spacing: 1.2px; }
  h3 { font-size: 20px; line-height: 1.35; margin: 0; }
  p { font-size: 13px; color: var(--muted); margin: 6px 0 13px; }
  .go { font-size: 13px; font-weight: 700; color: var(--navy); display: flex; align-items: center; gap: 5px; }
}
.center::after {
  content: ''; position: absolute; left: 0; bottom: 0; height: 4px;
  width: 100%; background: var(--accent);
}

/* === 双栏 === */
.columns {
  display: grid; grid-template-columns: minmax(0, 1.6fr) minmax(0, 1fr);
  gap: 18px; align-items: start; margin-top: 20px;
}
.panel {
  background: white; border: 1px solid var(--line);
  border-radius: 18px; padding: 23px; box-shadow: var(--shadow); min-width: 0;
  h2 { font-size: 21px; }
  .sub { font-size: 13px; color: var(--muted); margin: 5px 0 15px; }
}
.resource-short {
  display: flex; align-items: center; gap: 12px; width: 100%;
  text-align: left; padding: 14px 0; border-bottom: 1px solid var(--line);
  color: inherit; text-decoration: none;
  &:last-child { border-bottom: 0; }
  &:hover .arrow { color: var(--navy); transform: translateX(2px); }
  strong { display: block; color: var(--navy); font-size: 15px; }
  small { font-size: 12px; display: block; color: var(--muted); margin-top: 2px; }
  .arrow { margin-left: auto; color: var(--muted); transition: all 0.18s; }
}

/* === 指南步骤 === */
.guide-step { display: flex; gap: 13px; align-items: center; margin: 14px 0; }
.stepnum {
  width: 33px; height: 33px; border-radius: 9px; background: var(--mist);
  display: grid; place-items: center; color: var(--navy); font-weight: 800; flex: none; font-size: 13px;
}
.g-link { color: var(--navy); font-size: 14px; font-weight: 500; text-decoration: none;
  &:hover { text-decoration: underline; color: var(--blue); }
}

/* === 科室 chips === */
.dept-chips { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 24px; }
.dept-chips .chip {
  display: inline-flex; align-items: center; gap: 6px;
  background: #e8eef2; color: var(--navy);
  border-radius: 999px; font-size: 13px; padding: 8px 14px;
  font-weight: 600; text-decoration: none; transition: all 0.15s;
  &:hover { background: var(--navy); color: white; text-decoration: none; }
  .count {
    font-size: 11px; opacity: 0.65;
    &::before { content: '·'; margin-right: 4px; }
  }
}

/* === Feature cards === */
.feature-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 16px; }
.feature-card {
  background: white; border: 1px solid var(--line);
  border-radius: 16px; padding: 20px; min-height: 150px;
  box-shadow: var(--shadow); color: inherit; text-decoration: none;
  transition: transform .18s, box-shadow .18s;
  &:hover { transform: translateY(-3px); box-shadow: 0 12px 25px rgba(23,54,83,0.1); text-decoration: none; }
  .num { font-size: 12px; font-weight: 700; color: var(--muted); letter-spacing: 1px; }
  h3 { margin: 9px 0 5px; font-size: 19px; }
  p { font-size: 13px; color: var(--muted); line-height: 1.6; }
}

/* === Responsive === */
@media (max-width: 1050px) {
  .grid4 { grid-template-columns: repeat(2, 1fr); gap: 10px; }
  .columns { grid-template-columns: 1fr; }
}
@media (max-width: 760px) {
  .hero {
    grid-template-columns: 1fr; padding: 22px 20px; gap: 16px;
    min-height: auto; border-radius: 20px; margin-bottom: 18px;
  }
  .hero h1 { font-size: 28px; letter-spacing: -0.8px; }
  .hero h1 span { font-size: 20px; letter-spacing: -0.5px; margin-top: 5px; }
  .hero p { font-size: 13px; margin-top: 12px; line-height: 1.65; max-width: 100%; }
  .actions { margin-top: 14px; gap: 8px; }
  .actions .btn { padding: 8px 12px; font-size: 13px; min-height: 38px; }

  .hero-art {
    flex-direction: row; min-height: 88px; padding: 10px 14px; gap: 12px;
    text-align: left; justify-content: flex-start; border-radius: 16px;
  }
  .avatar-circle { width: 66px; height: 66px; font-size: 34px; margin-bottom: 0; flex: none; }
  .hero-art strong { font-size: 16px; }
  .hero-art small { font-size: 11px; max-width: none; }

  .grid4 { grid-template-columns: 1fr; gap: 12px; }
  .center { padding: 14px; min-height: 143px; border-radius: 14px; }
  .center .top { margin-bottom: 9px; }
  .center .symbol { width: 36px; height: 36px; border-radius: 10px; font-size: 18px; }
  .center h3 { font-size: 16px; line-height: 1.3; }
  .center p { font-size: 11px; margin: 5px 0 8px; }
  .center .go { font-size: 12px; }
  .center .index { font-size: 11px; }

  .columns { gap: 14px; }
  .panel { padding: 16px; border-radius: 15px; }
  .panel h2 { font-size: 19px; }

  .dept-chips { gap: 6px; margin-bottom: 18px; }
  .dept-chips .chip { padding: 7px 11px; font-size: 12px; }

  .section-heading { margin: 22px 0 12px; }
  .section-heading h2 { font-size: 20px; }
  .section-heading p { font-size: 12px; }

  .searchbox {
    padding: 6px 8px 6px 14px; gap: 8px; margin: 14px 0 18px; border-radius: 12px;
  }
  .searchbox .ico { font-size: 16px; }
  .searchbox input { font-size: 14px; padding: 8px 0; }
  .searchbox .btn { padding: 8px 14px; font-size: 12px; min-height: 36px; }
}
@media (max-width: 420px) {
  .hero h1 { font-size: 24px; }
  .hero h1 span { font-size: 18px; }
  .center { padding: 16px; }
  .hero-art strong { font-size: 15px; }
}
</style>
