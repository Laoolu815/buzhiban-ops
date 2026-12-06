<template>
  <div class="skeleton" :class="[`shape-${shape}`, { 'animate': !plain }]" :style="customStyle"></div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
const props = withDefaults(defineProps<{
  shape?: 'block' | 'circle' | 'line' | 'card' | 'text'
  width?: string
  height?: string
  plain?: boolean
}>(), { shape: 'block', width: 'auto', height: '20px', plain: false })
const customStyle = computed(() => {
  const s: Record<string, string> = {}
  if (props.width !== 'auto') s.width = props.width
  s.height = props.height
  return s
})
</script>

<style lang="scss" scoped>
.skeleton {
  background: linear-gradient(90deg, var(--border) 25%, #f0ece6 37%, var(--border) 63%);
  background-size: 400% 100%;
  border-radius: 4px;

  &.animate { animation: skeleton-loading 1.4s ease infinite; }
  &.shape-circle { border-radius: 50%; }
  &.shape-line { height: 14px; }
  &.shape-text { height: 14px; border-radius: 4px; margin-bottom: 8px; &:last-child { width: 60%; margin-bottom: 0; } }
  &.shape-card {
    border-radius: var(--radius-md);
    padding: 16px;
    background: var(--border);
    > * { animation: skeleton-loading 1.4s ease infinite; }
  }
}

@keyframes skeleton-loading {
  0% { background-position: 100% 50%; }
  100% { background-position: 0 50%; }
}
</style>
