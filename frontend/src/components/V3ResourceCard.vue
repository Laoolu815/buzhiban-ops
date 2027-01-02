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

    <router-link v-if="item.to" :to="item.to" class="resource-title">{{ item.title }}</router-link>
    <button v-else type="button" class="resource-title" @click="openDetail(item.id)">{{ item.title }}</button>

    <p>{{ item.desc }}</p>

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

const props = defineProps<{ item: V3CardItem; moduleId?: string }>()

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
