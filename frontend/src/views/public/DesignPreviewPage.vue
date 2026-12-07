<template>
  <div class="design-preview">
    <div class="iframe-wrap" ref="wrap">
      <iframe
        :src="designUrl"
        title="今晚不值班 V2.3 视觉设计稿"
        allow="fullscreen"
        referrerpolicy="no-referrer"
        @load="onLoad"
      ></iframe>
      <div v-if="loading" class="iframe-skeleton">
        <div class="skull-line l1"></div>
        <div class="skull-line l2"></div>
        <div class="skull-line l3"></div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const designUrl = 'https://37o4jlgohl7cppmghby.traesite.cn'
const loading = ref(true)

function onLoad() {
  setTimeout(() => (loading.value = false), 400)
}
</script>

<style lang="scss" scoped>
.design-preview {
  padding: 0;
  max-width: none;
  margin: 0;
}

.iframe-wrap {
  position: relative;
  background: white;
  overflow: hidden;
  aspect-ratio: 1200 / 2400;
  min-height: 100vh;

  iframe {
    position: absolute;
    top: -84px;
    left: 0;
    width: 100%;
    height: calc(100% + 84px);
    border: 0;
    display: block;
  }
}

.iframe-skeleton {
  position: absolute; inset: 0;
  background: linear-gradient(90deg, #f1f4f7 25%, #e5e8ec 50%, #f1f4f7 75%);
  background-size: 200% 100%;
  animation: skeleton-pulse 1.5s ease-in-out infinite;
  pointer-events: none;
  z-index: 2;
  .skull-line { position: absolute; height: 16px; border-radius: 8px; background: transparent; }
  .l1 { top: 40px; left: 40px; right: 40%; height: 60px; }
  .l2 { top: 120px; left: 40px; right: 60%; height: 20px; }
  .l3 { top: 160px; left: 40px; width: 200px; height: 36px; border-radius: 12px; }
}
@keyframes skeleton-pulse {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}

@media (max-width: 768px) {
  .iframe-wrap {
    aspect-ratio: auto;
    height: auto;
    min-height: 100vh;
    overflow: visible;
  }
  .iframe-wrap iframe {
    position: static;
    width: 100%;
    height: auto;
    min-height: 100vh;
  }
}
</style>
