<template>
  <article class="resource-card">
    <div class="resource-card-top">
      <div class="icon-tile" :class="`tone-${tone}`">
        <span v-if="item.url" class="source-mark" :style="{ color: item.brand || '#1d5372' }">{{ item.code || 'GO' }}</span>
        <V3Icon v-else :name="kindIcon" />
      </div>
      <span class="resource-type">{{ item.type }}</span>
      <button
        type="button"
        class="icon-btn"
        :class="{ saved: faved }"
        :aria-pressed="faved"
        :aria-label="`${faved ? '取消收藏' : '收藏'}${item.title}`"
        :title="faved ? '取消收藏' : '收藏'"
        @click="toggleFavorite(item.id)"
      >
        <V3Icon name="star" />
      </button>
    </div>

    <router-link v-if="item.to" :to="item.to" class="resource-title" v-html="hl(item.title)"></router-link>
    <button v-else type="button" class="resource-title" @click="openDetail(item.id)" v-html="hl(item.title)"></button>

    <p v-html="hl(item.desc)"></p>

    <div class="resource-foot">
      <span>{{ footLabel }}</span>
      <a v-if="item.url" class="link-btn" :href="item.url" target="_blank" rel="noopener noreferrer">
        访问官网 <V3Icon name="external" />
      </a>
      <router-link v-else-if="item.to" class="link-btn" :to="item.to">
        查看详情 <V3Icon name="chevron" />
      </router-link>
      <button v-else type="button" class="link-btn" @click="openDetail(item.id)">
        打开 <V3Icon name="chevron" />
      </button>
    </div>
  </article>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import V3Icon from '@/components/V3Icon.vue'
import { moduleFor, type V3Item } from '@/content/v3Data'
import { isFavorite, toggleFavorite, openDetail } from '@/utils/v3Store'

export interface V3CardItem extends V3Item {
  to?: string
  /** API 资源或文章卡片显式传入色调；缺省按所属模块取色 */
  tone?: string
}

const props = defineProps<{ item: V3CardItem; moduleId?: string; highlight?: string }>()

const escHtml = (s: string) =>
  s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] as string))

/** 把标题/简介中命中的搜索词用 <mark> 高亮（先整体转义，避免注入） */
const hl = (text: string) => {
  const q = (props.highlight || '').trim()
  if (!q) return escHtml(text)
  const terms = q.split(/\s+/).filter(Boolean)
    .map(t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
  if (!terms.length) return escHtml(text)
  const parts = text.split(new RegExp(`(${terms.join('|')})`, 'gi'))
  return parts.map((p, i) => (i % 2 ? `<mark>${escHtml(p)}</mark>` : escHtml(p))).join('')
}

const faved = computed(() => isFavorite(props.item.id))

const tone = computed(() => {
  if (props.item.tone) return props.item.tone
  return moduleFor(props.moduleId || props.item.group || 'tools')?.tone || 'blue'
})

const kindIcon = computed(() => {
  if (props.item.kind === 'checklist') return 'check'
  if (props.item.kind === 'article' || props.item.kind === 'api-article') return 'book'
  return 'file'
})

const footLabel = computed(() => {
  if (props.item.url) return '官方来源导航'
  if (props.item.kind === 'checklist') return '清单 · 本地进度'
  if (props.item.kind === 'article' || props.item.kind === 'api-article') return props.item.source || '阅读材料'
  if (props.item.kind === 'api-resource') return props.item.source || '已审核资源'
  if (props.item.kind === 'template') return '可复制模板'
  return props.item.source || '平台原创'
})
</script>
