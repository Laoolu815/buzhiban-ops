<template>
  <div class="v3-directory">
    <div class="page-heading">
      <div class="icon-tile tone-teal"><V3Icon name="globe" /></div>
      <div>
        <h1>医学资源导航</h1>
        <p>文献、指南、研究与数据库</p>
      </div>
    </div>

    <div class="notice">
      <V3Icon name="info" />
      <span>{{ MODULE_NOTICES.directory }}</span>
    </div>

    <div class="filterbar" role="group" aria-label="筛选资源">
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
    <div class="result-meta">显示 {{ shown.length }} 项，共 {{ LINKS.length }} 项</div>

    <div class="resource-grid">
      <V3ResourceCard v-for="l in shown" :key="l.id" :item="l" module-id="directory" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import V3Icon from '@/components/V3Icon.vue'
import V3ResourceCard from '@/components/V3ResourceCard.vue'
import { LINKS, MODULE_NOTICES } from '@/content/v3Data'

const filter = ref('全部')
const types = computed(() => ['全部', ...new Set(LINKS.map(l => l.type))])
const shown = computed(() => (filter.value === '全部' ? LINKS : LINKS.filter(l => l.type === filter.value)))
</script>
