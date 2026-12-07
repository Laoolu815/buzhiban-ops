<template>
  <div class="empty-state" :class="[`variant-${variant}`, centered ? 'centered' : '']">
    <!-- 优先 SVG 插画 -->
    <img v-if="illustration" class="empty-illust" :src="illustration" :alt="title" />
    <div v-else class="empty-icon">{{ icon }}</div>
    <div class="empty-title">{{ title }}</div>
    <div v-if="subtitle" class="empty-sub">{{ subtitle }}</div>
    <div v-if="hint" class="empty-hint">{{ hint }}</div>
    <div v-if="actionText" class="empty-actions">
      <a v-if="actionHref" :href="actionHref" class="btn-primary" :class="{ 'btn-outline': actionVariant === 'ghost' }">
        {{ actionText }}
      </a>
      <button v-else @click="$emit('action')" class="btn-primary" :class="{ 'btn-outline': actionVariant === 'ghost' }">
        {{ actionText }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  icon?: string
  title: string
  subtitle?: string
  hint?: string
  actionText?: string
  actionHref?: string
  actionVariant?: 'primary' | 'ghost'
  variant?: 'default' | 'soft'
  centered?: boolean
  illustration?: string  // 'empty-duty' | 'empty-doc' | 'empty-chat' | 'empty-chart' | full URL
}>()

defineEmits<{ (action: []): void }>()

const illustration = computed(() => {
  if (!props.illustration) return ''
  if (props.illustration.startsWith('http') || props.illustration.startsWith('/')) return props.illustration
  const map: Record<string, string> = {
    'duty': '/illus-empty-duty.svg',
    'doc': '/illus-empty-doc.svg',
    'chat': '/illus-empty-chat.svg',
    'chart': '/illus-empty-chart.svg',
    'article': '/illus-empty-doc.svg',
    'resource': '/illus-empty-doc.svg',
    'community': '/illus-empty-chat.svg',
    'dashboard': '/illus-empty-chart.svg',
  }
  return map[props.illustration] || ''
})
</script>

<style lang="scss" scoped>
.empty-state {
  padding: 48px 32px;
  text-align: center;
  max-width: 420px;
  margin: 0 auto;

  &.centered {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    min-height: 240px;
  }

  &.variant-soft {
    background: var(--warm-paper);
    border-radius: var(--radius-lg);
    padding: 40px 24px;
  }
}

.empty-illust {
  width: 280px; height: auto;
  margin-bottom: 16px;
  filter: drop-shadow(0 4px 12px rgba(23,54,83,0.08));
}

.empty-icon {
  font-size: 52px;
  line-height: 1;
  margin-bottom: 16px;
  filter: saturate(0.9);
  opacity: 0.85;
}

.empty-title {
  font-size: 16px;
  font-weight: 600;
  color: var(--midnight-blue);
  margin-bottom: 6px;
}

.empty-sub {
  font-size: 13px;
  color: var(--text-secondary);
  line-height: 1.6;
  margin-bottom: 4px;
}

.empty-hint {
  font-size: 12px;
  color: var(--text-muted);
  margin-top: 8px;
}

.empty-actions {
  margin-top: 20px;
  .btn-primary {
    display: inline-block;
    background: var(--navy);
    color: white;
    padding: 9px 22px;
    border-radius: 100px;
    font-size: 13px;
    font-weight: 500;
    text-decoration: none;
    border: none;
    cursor: pointer;
    transition: all 0.2s;
    &:hover { background: var(--midnight-blue); text-decoration: none; transform: translateY(-1px); }
    &.btn-outline {
      background: transparent;
      color: var(--navy);
      border: 1px solid var(--navy);
      &:hover { background: var(--navy); color: white; }
    }
  }
}
</style>
