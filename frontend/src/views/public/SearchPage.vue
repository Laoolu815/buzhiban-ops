<template>
  <div class="v3-search">
    <div class="page-heading">
      <div class="icon-tile tone-teal"><V3Icon name="search" /></div>
      <div>
        <h1>{{ query ? `“${query}”的搜索结果` : '搜索全站资源' }}</h1>
        <p>{{ query ? '按标题、类型、简介和关键词搜索' : '输入一个问题、关键词或服务名称' }}</p>
      </div>
    </div>

    <!-- 未输入关键词：给出常用入口，而不是死路 -->
    <section v-if="!query" class="panel search-suggest">
      <h3>试试这些关键词</h3>
      <p>从交班、值班到科研与规培，快速定位常用资源。</p>
      <div class="filterbar" style="margin-bottom: 0">
        <router-link
          v-for="kw in suggestions"
          :key="kw"
          class="chip"
          :to="{ path: '/search', query: { q: kw } }"
        >{{ kw }}</router-link>
      </div>
    </section>

    <template v-else>
      <div class="filterbar" role="group" aria-label="筛选搜索范围">
        <button
          v-for="s in scopes"
          :key="s.key"
          type="button"
          class="chip"
          :class="{ active: scope === s.key }"
          :aria-pressed="scope === s.key"
          @click="scope = s.key"
        >{{ s.label }}</button>
      </div>

      <div v-if="publicDataError" class="result-meta">平台内容加载失败：{{ publicDataError }}</div>
      <div class="result-meta">
        <template v-if="loadingMore">正在加载平台内容…</template>
        <template v-else>搜索到 {{ total }} 项，当前显示 {{ shown.length }} 项</template>
      </div>

      <div v-if="shown.length" class="resource-grid">
        <V3ResourceCard v-for="item in shown" :key="`${item.id}-${item.kind || 'local'}`" :item="item" :highlight="query" />
      </div>
      <V3Skeleton v-if="loadingMore" :count="3" />
      <div v-if="!shown.length && !loadingMore" class="empty">
        <V3Icon name="file" />
        <strong>没有匹配的资源</strong>
        试试其他关键词，例如“值班”“科研”“规培”。
        <div>
          <button type="button" class="secondary btn-sm" @click="clearQuery">清空关键词</button>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import V3Icon from '@/components/V3Icon.vue'
import V3ResourceCard, { type V3CardItem } from '@/components/V3ResourceCard.vue'
import V3Skeleton from '@/components/V3Skeleton.vue'
import { ALL_RESOURCES, MODULES } from '@/content/v3Data'
import {
  ensurePublicData, resources, articles, publicDataError, publicDataLoading,
  RES_TYPE_LABEL, resourceKeywords, articleCategoryName,
} from '@/composables/usePublicData'

const route = useRoute()
const router = useRouter()
const scope = ref<'all' | 'local' | 'api' | 'article'>('all')
const scopes = [
  { key: 'all', label: '全部' },
  { key: 'local', label: '原创清单模板' },
  { key: 'api', label: '平台资源' },
  { key: 'article', label: '学习文章' },
] as const
const suggestions = ['值班', '交班', '科研', '规培', '文献', '沟通']

const query = computed(() => (typeof route.query.q === 'string' ? route.query.q.trim() : ''))
const terms = computed(() => query.value.toLowerCase().split(/\s+/).filter(Boolean))
const loadingMore = computed(() => publicDataLoading.value && !resources.value.length && !publicDataError.value)

const clearQuery = () => router.push({ path: '/search' })

const moduleTitle = (id: string) => MODULES.find(m => m.id === id)?.title || ''

const localHits = computed<V3CardItem[]>(() => {
  if (!terms.value.length) return []
  return ALL_RESOURCES.filter(r =>
    terms.value.every(t =>
      [r.title, r.type, r.desc, ...(r.tags || []), moduleTitle(r.group)].join(' ').toLowerCase().includes(t),
    ),
  )
})

const apiHits = computed<V3CardItem[]>(() => {
  if (!terms.value.length) return []
  return resources.value
    .filter(r =>
      terms.value.every(t =>
        [r.title, r.subtitle || '', r.source_organization || '', resourceKeywords(r).join(' '), RES_TYPE_LABEL[r.type || ''] || '']
          .join(' ').toLowerCase().includes(t),
      ),
    )
    .map(r => ({
      id: r.id,
      group: 'tools',
      type: RES_TYPE_LABEL[r.type || ''] || '平台资源',
      title: r.title,
      desc: r.subtitle || resourceKeywords(r).slice(0, 4).join(' · ') || '点击查看详情',
      kind: 'api-resource',
      tone: 'blue',
      source: r.source_organization || '平台已审核资源',
      to: `/tools/${r.id}`,
    }) as V3CardItem)
})

const articleHits = computed<V3CardItem[]>(() => {
  if (!terms.value.length) return []
  return articles.value
    .filter(a =>
      terms.value.every(t =>
        [a.title, a.excerpt || '', a.summary || '', a.category?.name || '', a.category?.slug || '']
          .join(' ').toLowerCase().includes(t),
      ),
    )
    .map(a => ({
      id: a.id,
      group: 'learn',
      type: articleCategoryName(a),
      title: a.title,
      desc: a.excerpt || a.summary || '点击查看全文',
      kind: 'api-article',
      tone: 'indigo',
      source: articleCategoryName(a),
      to: `/learn/article/${a.id}`,
    }) as V3CardItem)
})

const grouped = computed(() => {
  const local = scope.value === 'all' || scope.value === 'local' ? localHits.value : []
  const api = scope.value === 'all' || scope.value === 'api' ? apiHits.value : []
  const article = scope.value === 'all' || scope.value === 'article' ? articleHits.value : []
  return { local, api, article, list: [...local, ...api, ...article] }
})

const total = computed(() => grouped.value.list.length)
const shown = computed(() => grouped.value.list)

onMounted(() => { ensurePublicData() })
</script>
