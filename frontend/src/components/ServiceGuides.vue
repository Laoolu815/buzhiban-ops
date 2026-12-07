<template>
  <section class="service-guides" :aria-label="heading">
    <div class="sg-heading">
      <h2>{{ heading }}</h2>
      <p>平台原创使用与学习方法 · 不提供个体诊疗建议</p>
    </div>
    <div class="sg-grid">
      <details v-for="guide in visible" :key="guide.id" class="sg-card card">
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
.service-guides{margin:32px 0;min-width:0}
.sg-heading{margin-bottom:18px}.sg-heading h2{color:var(--navy,#173653);font-size:22px;margin:0 0 6px}
.sg-heading p{color:var(--text-secondary,#647582);font-size:13px;margin:0}
.sg-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;align-items:start}
.sg-card{border:1px solid var(--border,#E0E8ED);border-radius:16px;background:#fff;overflow:hidden}
.sg-card summary{cursor:pointer;min-height:44px;padding:18px;color:#173653}
.sg-card summary:focus-visible,.sg-link:focus-visible{outline:3px solid #377DA8;outline-offset:-3px}
.sg-title{font-size:16px;font-weight:700}.sg-intro{display:block;font-size:13px;color:#647582;line-height:1.65;margin:8px 0 0}
.sg-body{padding:0 18px 18px;line-height:1.75;font-size:14px;color:#243746}
.sg-body ol{padding-left:22px;margin:0 0 14px}.sg-body li+li{margin-top:8px}
.sg-result{background:#F5F2EA;border-radius:10px;padding:12px;margin:12px 0}
.sg-link{display:inline-flex;align-items:center;min-height:44px;color:#173653;font-weight:600}
@media(max-width:780px){.sg-grid{grid-template-columns:minmax(0,1fr)}.sg-card summary{padding:16px}}
</style>
