<template>
  <div class="v3-community">
    <div class="page-heading">
      <div class="icon-tile tone-rose"><V3Icon name="users" /></div>
      <div>
        <h1>同行社区</h1>
        <p>共创主题、投稿与反馈</p>
      </div>
    </div>

    <div class="notice">
      <V3Icon name="info" />
      <span>{{ MODULE_NOTICES.community }}</span>
    </div>

    <div class="filterbar" role="group" aria-label="筛选社区内容">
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
    <div v-if="publicDataError" class="result-meta">社区文章加载失败：{{ publicDataError }}</div>
    <div class="result-meta">
      <template v-if="loadingMore">正在加载社区文章…</template>
      <template v-else>显示 {{ shown.length }} 项，共 {{ allItems.length }} 项</template>
    </div>

    <div v-if="shown.length" class="resource-grid">
      <V3ResourceCard v-for="item in shown" :key="item.id" :item="item" module-id="community" />
    </div>
    <V3Skeleton v-if="loadingMore" :count="3" />
    <div v-if="!shown.length && !loadingMore" class="empty">
      <V3Icon name="users" />
      <strong>暂无匹配内容</strong>
      试试切换筛选条件。
    </div>

    <section class="section panel">
      <h3>共创投稿草稿</h3>
      <p>写下学习经验、资源建议或改进反馈。禁止录入患者身份信息。</p>
      <div class="draft-area">
        <label for="draft-text" class="result-meta">草稿内容（仅本机）</label>
        <textarea id="draft-text" v-model="draft" class="field" placeholder="记录想分享的主题及依据…"></textarea>
        <button type="button" class="primary btn-sm" @click="saveDraft(draft)">保存本地草稿</button>
        <span v-if="savedHint" class="result-meta" style="margin-left: 9px">草稿已保存在本机，未提交到后台。</span>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import V3Icon from '@/components/V3Icon.vue'
import V3ResourceCard, { type V3CardItem } from '@/components/V3ResourceCard.vue'
import V3Skeleton from '@/components/V3Skeleton.vue'
import { CATALOG, MODULE_NOTICES } from '@/content/v3Data'
import { ensurePublicData, articles, publicDataError, publicDataLoading, articleCategoryName } from '@/composables/usePublicData'
import { v3State, saveDraft as persistDraft } from '@/utils/v3Store'

const filter = ref('全部')
const loadingMore = computed(() => publicDataLoading.value && !articles.value.length && !publicDataError.value)
const draft = ref(v3State.draft)
const savedHint = ref(false)

const saveDraft = (text: string) => {
  persistDraft(text)
  savedHint.value = true
  setTimeout(() => { savedHint.value = false }, 2600)
}

const localCommunity: V3CardItem[] = CATALOG.filter(c => c.group === 'community')

const articleCards = computed<V3CardItem[]>(() =>
  articles.value
    .filter(a => a.category?.slug === 'night-duty-talk')
    .map(a => ({
      id: a.id,
      group: 'community',
      type: articleCategoryName(a),
      title: a.title,
      desc: a.excerpt || a.summary || '点击查看全文',
      kind: 'api-article',
      tone: 'rose',
      source: articleCategoryName(a),
      to: `/learn/article/${a.id}`,
    }) as V3CardItem),
)

const allItems = computed<V3CardItem[]>(() => [...localCommunity, ...articleCards.value])
const types = computed(() => ['全部', ...new Set(allItems.value.map(i => i.type))])
const shown = computed(() => (filter.value === '全部' ? allItems.value : allItems.value.filter(i => i.type === filter.value)))

watch(() => v3State.draft, (v) => { if (!savedHint.value) draft.value = v })

onMounted(() => { ensurePublicData() })
</script>
