<template>
  <section class="service-guides" :aria-label="heading">
    <div class="sg-heading">
      <h2>{{ heading }}</h2>
      <p>平台原创使用与学习方法 · 不提供个体诊疗建议</p>
    </div>
    <div class="sg-grid">
      <details v-for="guide in visible" :key="guide.id" class="sg-card">
        <summary>
          <span class="sg-title">{{ guide.title }}</span>
          <span class="sg-intro">{{ guide.intro }}</span>
        </summary>
        <div class="sg-body">
          <ol><li v-for="step in guide.steps" :key="step">{{ step }}</li></ol>
          <p class="sg-result"><strong>建议产出：</strong>{{ guide.result }}</p>
          <router-link :to="guide.to" class="sg-link">{{ guide.cta }} →</router-link>
        </div>
      </details>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { serviceGuides, type GuideCenter } from '@/content/serviceGuides'
const props = withDefaults(defineProps<{ center: GuideCenter; heading?: string; stage?: string }>(), { heading: '实用指南', stage: 'all' })
const visible = computed(() => serviceGuides[props.center].filter(g => props.stage === 'all' || !g.stage || g.stage === 'all' || g.stage === props.stage))
</script>

<style scoped>
.service-guides { margin: 32px 0 0; min-width: 0; }
.sg-heading { margin-bottom: 13px; }
.sg-heading h2 { color: var(--navy); font-size: 19px; margin: 0 0 3px; letter-spacing: -0.3px; font-weight: 750; }
.sg-heading p { color: var(--muted); font-size: 12px; margin: 0; }
.sg-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; align-items: start; }
.sg-card { border: 1px solid var(--line); border-radius: var(--radius, 15px); background: #fff; overflow: hidden; box-shadow: var(--shadow); }
.sg-card summary { cursor: pointer; min-height: 44px; padding: 15px 16px; color: var(--ink); }
.sg-card summary:focus-visible, .sg-link:focus-visible { outline: 3px solid #c49a58; outline-offset: -3px; }
.sg-title { font-size: 14px; font-weight: 750; }
.sg-intro { display: block; font-size: 12px; color: var(--muted); line-height: 1.65; margin: 6px 0 0; }
.sg-body { padding: 0 16px 16px; line-height: 1.75; font-size: 13px; color: #304c4b; }
.sg-body ol { padding-left: 20px; margin: 0 0 12px; }
.sg-body li + li { margin-top: 6px; }
.sg-result { background: #f4f6f2; border-radius: 9px; padding: 10px 12px; margin: 10px 0; font-size: 12px; }
.sg-link { display: inline-flex; align-items: center; min-height: 32px; color: var(--teal); font-weight: 650; font-size: 12px; }
@media (max-width: 780px) { .sg-grid { grid-template-columns: minmax(0, 1fr); } .sg-card summary { padding: 13px 14px; } }
</style>
