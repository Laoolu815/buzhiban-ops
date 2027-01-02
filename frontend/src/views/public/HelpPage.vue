<template>
  <div class="v3-help">
    <div class="page-heading">
      <div class="icon-tile tone-blue"><V3Icon name="info" /></div>
      <div>
        <h1>帮助中心</h1>
        <p>如何使用工具库 / 学习中心 / 同行社区 · 常见问题</p>
      </div>
    </div>

    <div class="notice">
      <V3Icon name="info" />
      <span>站内所有清单与模板仅用于学习、自查与工作组织，不替代病历、医嘱、医院制度或临床决策。</span>
    </div>

    <div class="quick-grid">
      <router-link v-for="f in faqs" :key="f.q" :to="f.to" class="quick-card">
        <span class="icon-tile" :class="`tone-${f.tone}`"><V3Icon :name="f.icon" /></span>
        <span>
          <strong>{{ f.q }}</strong>
          <small>{{ f.a }}</small>
        </span>
        <V3Icon name="chevron" cls="arrow" />
      </router-link>
    </div>

    <ServiceGuides center="help" heading="使用指南" />
  </div>
</template>

<script setup lang="ts">
import V3Icon from '@/components/V3Icon.vue'
import ServiceGuides from '@/components/ServiceGuides.vue'

const faqs = [
  { q: '如何使用临床工具库？', a: '模板、速查与句库按科室分类，点击即可查看详情。', to: '/tools', icon: 'tool', tone: 'blue' },
  { q: '学习阶段怎么选？', a: '按身份与阶段筛选学习内容，并配合行动指南。', to: '/learn', icon: 'book', tone: 'indigo' },
  { q: '我的收藏在哪？', a: '在工作台查看收藏、清单进度与笔记，数据存本机浏览器。', to: '/workspace', icon: 'star', tone: 'amber' },
  { q: '诊疗建议？', a: '所有模板仅供教学参考框架，诊疗以最新指南与所在医院规范为准。', to: '/about', icon: 'file', tone: 'teal' },
]
</script>
