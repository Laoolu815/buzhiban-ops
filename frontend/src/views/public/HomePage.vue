<template>
  <div class="v3-home">
    <!-- Hero -->
    <section class="hero">
      <div class="hero-copy">
        <div class="eyebrow"><i></i>BUZHIBAN · DOCTOR WORKSPACE</div>
        <h1>让临床工作多一份从容，<br />让白袍生活少一份孤独。</h1>
        <p>从工作清单、循证资源到科研与职业成长，为每一段青年医生的成长旅程提供一个可靠入口。</p>
        <router-link class="primary" to="/workspace">
          进入我的工作台 <V3Icon name="arrow" />
        </router-link>
      </div>
      <div class="hero-img" role="img" aria-label="医院学习空间中的白大衣、听诊器与笔记本"></div>
    </section>

    <!-- 常用入口 -->
    <section class="section">
      <div class="section-heading">
        <div>
          <span class="sec-eyebrow">01 · 快速开始</span>
          <h2>今天，从这里开始</h2>
          <p>常用工作入口</p>
        </div>
      </div>
      <div class="quick-grid">
        <button
          v-for="qc in quickCards"
          :key="qc.id"
          type="button"
          class="quick-card"
          @click="openDetail(qc.id)"
        >
          <span class="icon-tile" :class="`tone-${qc.tone}`"><V3Icon :name="qc.icon" /></span>
          <span>
            <strong>{{ qc.title }}</strong>
            <small>{{ qc.desc }}</small>
          </span>
          <V3Icon name="chevron" cls="arrow" />
        </button>
      </div>
    </section>

    <!-- 六大服务 + 我的进度 -->
    <div class="home-lower">
      <section class="section">
        <div class="section-heading">
          <div>
            <span class="sec-eyebrow">02 · 服务模块</span>
            <h2>六大服务</h2>
            <p>围绕临床工作、学习与长期成长</p>
          </div>
        </div>
        <div class="module-grid">
          <router-link v-for="m in MODULES" :key="m.id" :to="`/${m.id}`" class="module-card">
            <span class="icon-tile" :class="`tone-${m.tone}`"><V3Icon :name="m.icon" /></span>
            <div>
              <h3>{{ m.title }}</h3>
              <p>{{ m.desc }}</p>
              <small>{{ counts[m.id] }} 个可用条目</small>
            </div>
            <V3Icon name="chevron" cls="arrow" />
          </router-link>
        </div>
      </section>

      <aside class="section">
        <div class="section-heading">
          <div>
            <span class="sec-eyebrow">本机数据</span>
            <h2>我的进度</h2>
          </div>
        </div>
        <div class="panel personal-card">
          <div class="person-title">
            <div class="icon-tile"><V3Icon name="workspace" /></div>
            <div>
              <h3>个人工作台</h3>
              <p style="margin: 2px 0 0">无需登录，本机即可使用</p>
            </div>
          </div>
          <div class="metrics">
            <div class="metric">
              <strong>{{ v3State.favorites.length }}</strong>
              <small>收藏资源</small>
            </div>
            <div class="metric">
              <strong>{{ doneCount }}/{{ v3State.tasks.length }}</strong>
              <small>个人任务</small>
            </div>
          </div>
          <router-link class="primary" to="/workspace">
            查看个人工作台 <V3Icon name="arrow" />
          </router-link>
          <div class="small-list">
            <router-link to="/research">整理我的科研学习 <V3Icon name="chevron" /></router-link>
            <router-link to="/grow">建立季度成长计划 <V3Icon name="chevron" /></router-link>
          </div>
        </div>
      </aside>
    </div>

    <!-- 医学资源导航 -->
    <section class="section">
      <div class="section-heading">
        <div>
          <span class="sec-eyebrow">03 · 官方入口</span>
          <h2>医学资源导航</h2>
          <p>直达官方资源，请核对原文版本与适用范围</p>
        </div>
        <router-link class="link-btn" to="/directory">查看全部 <V3Icon name="chevron" /></router-link>
      </div>
      <div class="resource-grid">
        <V3ResourceCard v-for="l in LINKS.slice(0, 3)" :key="l.id" :item="l" module-id="directory" />
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue'
import V3Icon from '@/components/V3Icon.vue'
import V3ResourceCard from '@/components/V3ResourceCard.vue'
import { LINKS, MODULES, CATALOG, moduleCount } from '@/content/v3Data'
import { openDetail, v3State } from '@/utils/v3Store'
import { ensurePublicData, resources, articles } from '@/composables/usePublicData'

const quickCards = [
  { id: 't-handover', title: '交班自查', desc: '快速勾选任务', icon: 'check', tone: 'blue' },
  { id: 't-record', title: '病程学习核对', desc: '空白记录框架', icon: 'file', tone: 'teal' },
  { id: 'r-pubmed', title: '查找医学文献', desc: 'PubMed 官方入口', icon: 'search', tone: 'indigo' },
  { id: 't-literature', title: '文献阅读笔记', desc: '整理学习证据', icon: 'book', tone: 'amber' },
]

const doneCount = computed(() => v3State.tasks.filter(t => t.done).length)

const counts = computed<Record<string, number>>(() => {
  const localCount = (group: string) => CATALOG.filter(c => c.group === group).length
  const articleCount = (slugs: string[]) =>
    articles.value.filter(a => slugs.includes(a.category?.slug || '')).length
  return {
    tools: localCount('tools') + resources.value.length,
    directory: moduleCount('directory'),
    learn: localCount('learn') + articleCount(['clinical-flash', 'survival-guide', 'white-growth']),
    research: localCount('research'),
    grow: localCount('grow') + articleCount(['white-growth']),
    community: localCount('community') + articleCount(['night-duty-talk']),
  }
})

onMounted(() => { ensurePublicData() })
</script>
