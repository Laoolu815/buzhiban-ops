<template>
  <component :is="layoutComp">
    <router-view v-slot="{ Component }">
      <component :is="Component" />
    </router-view>
  </component>
</template>

<script setup lang="ts">
import { computed, defineAsyncComponent } from 'vue'
import { useRoute } from 'vue-router'

const PublicLayout = defineAsyncComponent(() => import('@/layouts/PublicLayout.vue'))
const AdminLayout = defineAsyncComponent(() => import('@/layouts/AdminLayout.vue'))
const BlankLayout = defineAsyncComponent(() => import('@/layouts/BlankLayout.vue'))

const route = useRoute()
const layoutComp = computed(() => {
  switch (route.meta.layout) {
    case 'admin': return AdminLayout
    case 'blank': return BlankLayout
    default: return PublicLayout
  }
})
</script>
