<template>
  <div class="v3-tools">
    <div class="page-heading">
      <div class="icon-tile tone-blue"><V3Icon name="tool" /></div>
      <div>
        <h1>临床工具库</h1>
        <p>空白模板、清单、沟通表达</p>
      </div>
    </div>

    <div class="notice">
      <V3Icon name="info" />
      <span>{{ MODULE_NOTICES.tools }}</span>
    </div>

    <div class="filterbar" role="group" aria-label="筛选资源类型">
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

    <div class="filter-label">按科室浏览（平台已审核资源 · {{ departments.length }} 个科室）</div>
    <div class="filterbar" role="group" aria-label="按科室筛选">
      <button
        type="button"
        class="chip"
        :class="{ active: !activeDept }"
        :aria-pressed="!activeDept"
        @click="activeDept = ''"
      >全部科室</button>
      <button
        v-for="d in departments"
        :key="d.id"
        type="button"
        class="chip"
        :class="{ active: activeDept === d.slug }"
        :aria-pressed="activeDept === d.slug"
        @click="activeDept = d.slug"
      >{{ d.name }}<template v-if="d.template_count"> · {{ d.template_count }}</template></button>
    </div>

    <div v-if="publicDataError" class="result-meta">平台资源加载失败：{{ publicDataError }}（原创清单与模板仍可使用）</div>
    <div class="result-meta">
      <template v-if="loadingMore">正在加载平台资源…</template>
      <template v-else>显示 {{ shown.length }} 项，共 {{ allItems.length }} 项</template>
    </div>

    <div v-if="shown.length" class="resource-grid">
      <V3ResourceCard v-for="item in shown" :key="item.id" :item="item" module-id="tools" />
    </div>
    <V3Skeleton v-if="loadingMore" :count="3" />
    <div v-if="!shown.length && !loadingMore" class="empty">
      <V3Icon name="file" />
      <strong>没有匹配的资源</strong>
      试试切换类型或科室筛选。
      <div>
        <button type="button" class="secondary btn-sm" @click="resetFilters">重置筛选</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import V3Icon from '@/components/V3Icon.vue'
import V3ResourceCard, { type V3CardItem } from '@/components/V3ResourceCard.vue'
import V3Skeleton from '@/components/V3Skeleton.vue'
import { CATALOG, MODULE_NOTICES } from '@/content/v3Data'
import {
  ensurePublicData, resources, departments, publicDataError, publicDataLoading,
  RES_TYPE_LABEL, resourceKeywords,
} from '@/composables/usePublicData'

const route = useRoute()
const filter = ref('全部')
const activeDept = ref('')
const loadingMore = computed(() => publicDataLoading.value && !resources.value.length && !publicDataError.value)

const localTools: V3CardItem[] = CATALOG.filter(c => c.group === 'tools')

const apiCards = computed<V3CardItem[]>(() =>
  resources.value.map(r => ({
    id: r.id,
    group: 'tools',
    type: RES_TYPE_LABEL[r.type || ''] || r.type || '资源',
    title: r.title,
    desc: r.subtitle || resourceKeywords(r).slice(0, 4).join(' · ') || '点击查看详情',
    kind: 'api-resource',
    tone: 'blue',
    source: r.source_organization || '平台已审核资源',
    keywords: resourceKeywords(r),
    to: `/tools/${r.id}`,
  }) as V3CardItem),
)

const scopedApi = computed(() => {
  if (!activeDept.value) return apiCards.value
  const d = departments.value.find(x => x.slug === activeDept.value)
  if (!d) return []
  return apiCards.value.filter((_, i) => resources.value[i]?.department_id === d.id)
})

const allItems = computed<V3CardItem[]>(() => {
  const base: V3CardItem[] = activeDept.value ? [] : localTools
  return [...base, ...scopedApi.value]
})

const types = computed(() => ['全部', ...new Set(allItems.value.map(i => i.type))])

const shown = computed(() => {
  const list = filter.value === '全部' ? allItems.value : allItems.value.filter(i => i.type === filter.value)
  return list
})

const resetFilters = () => { filter.value = '全部'; activeDept.value = '' }

watch(activeDept, () => {
  if (!types.value.includes(filter.value)) filter.value = '全部'
})

const applyQuery = () => {
  const dept = route.query.dept as string | undefined
  if (dept) activeDept.value = dept
}

onMounted(() => {
  applyQuery()
  ensurePublicData()
})
watch(() => route.query.dept, applyQuery)
</script>
