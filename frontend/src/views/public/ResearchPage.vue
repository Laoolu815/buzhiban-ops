<template>
  <div class="v3-research">
    <div class="page-heading">
      <div class="icon-tile tone-amber"><V3Icon name="flask" /></div>
      <div>
        <h1>科研助手</h1>
        <p>文献阅读、选题与研究组织</p>
      </div>
    </div>

    <div class="notice">
      <V3Icon name="info" />
      <span>{{ MODULE_NOTICES.research }}</span>
    </div>

    <div class="filterbar" role="group" aria-label="筛选科研模板">
      <button
        v-for="t in types"
        :key="t"
        type="button"
        class="chip"
        :class="{ active: filter === t }"
        :aria-pressed="filter === t"
        @click="filter = t"
      >{{ t }}</button>
    </div>
    <div class="result-meta">显示 {{ shown.length }} 项，共 {{ items.length }} 项</div>

    <div class="resource-grid">
      <V3ResourceCard v-for="item in shown" :key="item.id" :item="item" module-id="research" />
    </div>

    <section class="section">
      <div class="section-heading">
        <div>
          <h2>科研常用官方资源</h2>
          <p>文献检索、研究登记与报告规范入口</p>
        </div>
        <router-link class="link-btn" to="/directory">全部资源导航 <V3Icon name="chevron" /></router-link>
      </div>
      <div class="resource-grid">
        <V3ResourceCard v-for="l in researchLinks" :key="l.id" :item="l" module-id="research" />
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import V3Icon from '@/components/V3Icon.vue'
import V3ResourceCard from '@/components/V3ResourceCard.vue'
import { CATALOG, LINKS, MODULE_NOTICES } from '@/content/v3Data'

const filter = ref('全部')
const items = CATALOG.filter(c => c.group === 'research')
const types = computed(() => ['全部', ...new Set(items.map(i => i.type))])
const shown = computed(() => (filter.value === '全部' ? items : items.filter(i => i.type === filter.value)))

const researchLinks = LINKS.filter(l => (l.tags || []).includes('科研'))
</script>
