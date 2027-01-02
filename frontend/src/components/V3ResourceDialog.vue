<template>
  <dialog ref="dlg" class="v3-dialog" aria-labelledby="v3-dialog-title" @close="onNativeClose">
    <div v-if="item" class="dialog-inner">
      <div class="dialog-head">
        <div>
          <span class="dialog-header-tag">{{ item.type }}</span>
          <h2 id="v3-dialog-title">{{ item.title }}</h2>
        </div>
        <button type="button" class="icon-btn" aria-label="关闭详情" @click="closeDetail">
          <V3Icon name="close" />
        </button>
      </div>
      <p class="dialog-description">{{ item.desc }}</p>

      <!-- 官方外链 -->
      <template v-if="item.url">
        <div class="notice">
          <V3Icon name="info" />
          <span>链接将打开第三方官网，资源内容、版本与访问条件以原站为准。</span>
        </div>
        <div class="detail-actions">
          <a class="primary" :href="item.url" target="_blank" rel="noopener noreferrer">
            访问官方资源 <V3Icon name="external" />
          </a>
        </div>
      </template>

      <!-- 清单 -->
      <template v-else-if="item.kind === 'checklist'">
        <div class="result-meta">已完成 {{ checked.length }} / {{ item.items?.length || 0 }} 项</div>
        <div class="progress">
          <span :style="{ width: progressWidth }"></span>
        </div>
        <div>
          <label
            v-for="(s, i) in item.items"
            :key="i"
            class="check-row"
            :class="{ checked: checked.includes(i) }"
          >
            <input
              type="checkbox"
              :checked="checked.includes(i)"
              @change="onCheck(i, ($event.target as HTMLInputElement).checked)"
            />
            <span>{{ s }}</span>
          </label>
        </div>
        <div class="detail-actions">
          <button type="button" class="secondary btn-sm" @click="resetChecklist(item.id)">重置清单</button>
          <button type="button" class="primary btn-sm" @click="closeDetail">完成并返回</button>
        </div>
      </template>

      <!-- 可复制模板 -->
      <template v-else-if="item.kind === 'template'">
        <div class="template-body">{{ item.body }}</div>
        <div class="detail-actions">
          <button type="button" class="primary" @click="copyTemplate">
            <V3Icon name="copy" /> 复制模板
          </button>
        </div>
      </template>

      <!-- 阅读材料 -->
      <template v-else>
        <ol class="v3-article-body">
          <li v-for="(s, i) in articleSteps" :key="i">{{ s }}</li>
        </ol>
      </template>

      <p class="source-note">来源：{{ item.source || '平台原创' }}。仅供通用学习和资源导航。</p>
      <div class="detail-actions">
        <button
          type="button"
          class="icon-btn"
          :class="{ saved: faved }"
          :aria-pressed="faved"
          :aria-label="`${faved ? '取消收藏' : '收藏'}${item.title}`"
          @click="toggleFavorite(item.id)"
        >
          <V3Icon name="star" />
        </button>
        <span class="source-note" style="margin: 6px 0 0">收藏到我的工作台</span>
      </div>
    </div>
  </dialog>
</template>

<script setup lang="ts">
import { ref, computed, watch, nextTick } from 'vue'
import V3Icon from '@/components/V3Icon.vue'
import { findLocal } from '@/content/v3Data'
import {
  activeDetailId, closeDetail, isFavorite, toggleFavorite,
  checklistState, toggleCheck, resetChecklist, toast,
} from '@/utils/v3Store'

const dlg = ref<HTMLDialogElement | null>(null)
const item = computed(() => (activeDetailId.value ? findLocal(activeDetailId.value) : undefined))
const faved = computed(() => (item.value ? isFavorite(item.value.id) : false))
const checked = computed(() => (item.value ? checklistState(item.value.id) : []))
const progressWidth = computed(() => {
  const total = item.value?.items?.length || 0
  return total ? `${Math.round((checked.value.length / total) * 100)}%` : '0%'
})
const articleSteps = computed(() => (Array.isArray(item.value?.body) ? item.value!.body : []))

function onCheck(i: number, on: boolean) {
  if (item.value) toggleCheck(item.value.id, i, on)
}

function onNativeClose() {
  if (activeDetailId.value) closeDetail()
}

async function copyTemplate() {
  const text = typeof item.value?.body === 'string' ? item.value.body : ''
  if (!text) return
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text)
    } else {
      const ta = document.createElement('textarea')
      ta.value = text
      ta.style.position = 'fixed'
      ta.style.opacity = '0'
      document.body.appendChild(ta)
      ta.select()
      const ok = document.execCommand('copy')
      ta.remove()
      if (!ok) throw new Error('copy')
    }
    toast('模板已复制')
  } catch {
    const el = document.querySelector('.v3-dialog .template-body') as HTMLElement | null
    if (el) {
      const range = document.createRange()
      range.selectNodeContents(el)
      const sel = window.getSelection()
      sel?.removeAllRanges()
      sel?.addRange(range)
    }
    toast('无法自动复制，已选择模板文本，请手动复制')
  }
}

watch(activeDetailId, async (id) => {
  await nextTick()
  const el = dlg.value
  if (!el) return
  if (id && item.value) {
    if (!el.open) el.showModal()
  } else if (el.open) {
    el.close()
  }
})
</script>
