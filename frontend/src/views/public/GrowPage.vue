<template>
  <div class="grow-page">
    <div class="container">
      <header class="page-header">
        <h1>成长中心</h1>
        <p>9 个方向，陪着白袍从青涩走向从容</p>
      </header>

      <div class="grow-grid">
        <div
          v-for="g in growDirections"
          :key="g.title"
          class="grow-card card"
          :style="{ '--accent': g.color }"
          @click="showComingSoon(g.title)"
        >
          <div class="gc-icon">{{ g.icon }}</div>
          <h3>{{ g.title }}</h3>
          <p>{{ g.desc }}</p>
          <span class="gc-cta">查看 →</span>
        </div>
      </div>

      <div v-if="activeModal" class="modal-mask" @click.self="activeModal = null">
        <div class="modal-box card">
          <h2>🚧 建设中</h2>
          <p>「{{ activeModal }}」内容正在紧锣密鼓地整理中，敬请期待。</p>
          <button @click="activeModal = null">知道了</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const activeModal = ref<string | null>(null)

const growDirections = [
  { icon: '📋', title: '实习规培指南', desc: '从入科到出科的完整清单', color: '#377DA8' },
  { icon: '💪', title: '临床工作能力', desc: '值班、应急、团队协作', color: '#173653' },
  { icon: '💬', title: '医患沟通', desc: '说人话、会倾听、懂边界', color: '#5C9A96' },
  { icon: '🔬', title: '科研入门', desc: '从病例报告到 RCT', color: '#9C89B8' },
  { icon: '📝', title: '论文写作', desc: 'SCI 与中文期刊实用指南', color: '#377DA8' },
  { icon: '🧭', title: '职业规划', desc: '住院医到主治的十年地图', color: '#FFC857' },
  { icon: '📖', title: '学习方法', desc: '白袍的高效学习工具包', color: '#D68D85' },
  { icon: '❤️', title: '医生职业生活', desc: '不做燃烧自己的蜡烛', color: '#D68D85' },
  { icon: '🌱', title: '个人成长计划', desc: '定制你的年度成长路线', color: '#5C9A96' },
]

function showComingSoon(title: string) {
  activeModal.value = title
}
</script>

<style lang="scss" scoped>
.grow-page { padding: 48px 0; }
.page-header { text-align: center; margin-bottom: 48px; }
.page-header h1 { margin: 0 0 8px; font-size: 32px; color: var(--midnight-blue); }
.page-header p { margin: 0; color: var(--text-secondary); }

.grow-grid {
  display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px;
}
.grow-card {
  padding: 28px; cursor: pointer; transition: all 0.2s;
  border-left: 4px solid var(--accent);
  &:hover { transform: translateY(-3px); box-shadow: var(--shadow-lg); }
  .gc-icon { font-size: 32px; margin-bottom: 12px; }
  h3 { margin: 0 0 8px; font-size: 17px; color: var(--midnight-blue); }
  p { margin: 0 0 16px; font-size: 13px; color: var(--text-secondary); min-height: 36px; }
  .gc-cta { font-size: 13px; color: var(--accent); font-weight: 500; }
}

.modal-mask {
  position: fixed; inset: 0; background: rgba(23, 54, 83, 0.4);
  display: flex; align-items: center; justify-content: center;
  z-index: 1000;
}
.modal-box {
  padding: 36px; width: 380px; text-align: center;
  h2 { margin: 0 0 16px; color: var(--midnight-blue); }
  p { color: var(--text-secondary); margin: 0 0 24px; }
}
</style>
