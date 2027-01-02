<template>
  <div class="resource-grid" aria-hidden="true">
    <div v-for="n in count" :key="n" class="skeleton-card">
      <div class="sk-row">
        <span class="sk sk-tile"></span>
        <span class="sk sk-pill"></span>
      </div>
      <span class="sk sk-title"></span>
      <span class="sk sk-line"></span>
      <span class="sk sk-line short"></span>
      <span class="sk sk-foot"></span>
    </div>
  </div>
</template>

<script setup lang="ts">
withDefaults(defineProps<{ count?: number }>(), { count: 3 })
</script>
