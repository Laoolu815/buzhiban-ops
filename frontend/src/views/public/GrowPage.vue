<template>
  <div class="v3-grow">
    <div class="page-heading">
      <div class="icon-tile tone-teal"><V3Icon name="growth" /></div>
      <div>
        <h1>职业成长</h1>
        <p>临床能力、规划与白袍生活</p>
      </div>
    </div>

    <div class="notice">
      <V3Icon name="info" />
      <span>{{ MODULE_NOTICES.grow }}</span>
    </div>

    <div class="filterbar" role="group" aria-label="筛选成长内容">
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
    <div v-if="publicDataError" class="result-meta">成长文章加载失败：{{ publicDataError }}</div>
    <div class="result-meta">
      <template v-if="loadingMore">正在加载成长文章…</template>
      <template v-else>显示 {{ shown.length }} 项，共 {{ allItems.length }} 项</template>
    </div>

    <div v-if="shown.length" class="resource-grid">
      <V3ResourceCard v-for="item in shown" :key="item.id" :item="item" module-id="grow" />
    </div>
    <V3Skeleton v-if="loadingMore" :count="3" />
    <div v-if="!shown.length && !loadingMore" class="empty">
      <V3Icon name="growth" />
      <strong>暂无匹配内容</strong>
      试试切换筛选条件。
    </div>

    <ServiceGuides center="grow" heading="成长行动指南" />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import V3Icon from '@/components/V3Icon.vue'
import V3ResourceCard, { type V3CardItem } from '@/components/V3ResourceCard.vue'
import V3Skeleton from '@/components/V3Skeleton.vue'
import ServiceGuides from '@/components/ServiceGuides.vue'
import { CATALOG, MODULE_NOTICES } from '@/content/v3Data'
import { ensurePublicData, articles, publicDataError, publicDataLoading, articleCategoryName } from '@/composables/usePublicData'

const filter = ref('全部')
const loadingMore = computed(() => publicDataLoading.value && !articles.value.length && !publicDataError.value)
const localGrow: V3CardItem[] = CATALOG.filter(c => c.group === 'grow')

const articleCards = computed<V3CardItem[]>(() => {
  const growArticles = articles.value.filter(a => a.category?.slug === 'white-growth')
  return growArticles.map(a => ({
    id: a.id,
    group: 'grow',
    type: articleCategoryName(a),
    title: a.title,
    desc: a.excerpt || a.summary || '点击查看全文',
    kind: 'api-article',
    tone: 'teal',
    source: articleCategoryName(a),
    to: `/learn/article/${a.id}`,
  }) as V3CardItem)
})

const allItems = computed<V3CardItem[]>(() => [...localGrow, ...articleCards.value])
const types = computed(() => ['全部', ...new Set(allItems.value.map(i => i.type))])
const shown = computed(() => (filter.value === '全部' ? allItems.value : allItems.value.filter(i => i.type === filter.value)))

onMounted(() => { ensurePublicData() })
</script>
