<template>
  <div class="help-page">
    <div class="container">
      <header class="page-header">
        <h1>找帮助</h1>
        <p>常见问题与联系方式</p>
      </header>

      <div class="faq-list">
        <div
          v-for="(f, i) in faqs"
          :key="i"
          class="faq-card card"
          :class="{ open: openIdx === i }"
        >
          <div class="faq-q" @click="openIdx = openIdx === i ? -1 : i">
            <span>{{ f.q }}</span>
            <span class="faq-toggle">{{ openIdx === i ? '−' : '+' }}</span>
          </div>
          <div v-if="openIdx === i" class="faq-a" v-html="f.a"></div>
        </div>
      </div>

      <div class="contact-card card">
        <h3>📞 联系方式</h3>
        <div class="contact-grid">
          <div>
            <p class="c-label">邮件</p>
            <a href="mailto:hello@buzhiban.xx">hello@buzhiban.xx</a>
          </div>
          <div>
            <p class="c-label">投稿</p>
            <a href="mailto:submit@buzhiban.xx">submit@buzhiban.xx</a>
          </div>
          <div>
            <p class="c-label">商务合作</p>
            <a href="mailto:biz@buzhiban.xx">biz@buzhiban.xx</a>
          </div>
          <div>
            <p class="c-label">社区群</p>
            <span>见 <router-link to="/about">关于我们</router-link></span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const openIdx = ref<number>(0)

const faqs = [
  {
    q: '这些模板和速查靠谱吗？可以直接用来诊疗吗？',
    a: '模板和速查框架仅为教学参考，所有内容都会经过医学审核，但最终诊疗决策仍应以<strong>最新指南、所在医院规范和上级医师意见</strong>为准。本站不承担诊疗责任。',
  },
  {
    q: '我想投稿自己的模板或文章，怎么投？',
    a: '直接发邮件到 submit@buzhiban.xx，正文简述资源类型和适用科室，附件或链接附原文。编辑会在 1-3 个工作日内回复。',
  },
  {
    q: '我是医学生/住院医，可以加入运营团队吗？',
    a: '欢迎！我们在招募编辑审核、资源整理、社区运营的小伙伴。投简历请发 hello@buzhiban.xx。',
  },
  {
    q: '资源的来源机构是怎么标注的？',
    a: '每条资源在收录时都会核验来源，包括原文链接、作者或机构。来源核验未通过的资源不会对外展示。',
  },
  {
    q: '为什么有些文章显示"草稿"或"待审核"？',
    a: '本站内容经过多阶段审核：草稿 → 提交审核 → 医学审核 → 发布。你看到的状态反映了当前所处的阶段。',
  },
  {
    q: '我可以引用本站内容吗？',
    a: '可以转载和二次创作，请注明出处"今晚不值班 · 白袍研习社"。商业用途需提前联系授权。',
  },
  {
    q: '我的收藏和浏览记录会存在哪里？',
    a: '收藏保存在你本地浏览器的 localStorage，登录后也会同步到账号。我们不会把这些数据用于其他用途。见 <router-link to="/about">关于我们</router-link>。',
  },
  {
    q: '怎么进同行交流群？',
    a: '在 <router-link to="/about">关于我们</router-link> 页面的"怎么进交流群"部分有最新入口。',
  },
  {
    q: '可以给这个项目打赏吗？',
    a: '我们是独立运营的白袍研习社，暂无公开打赏通道。如果你觉得有帮助，欢迎把推荐给身边的同事同学 💙',
  },
]
</script>

<style lang="scss" scoped>
.help-page { padding: 48px 0; }
.page-header { text-align: center; margin-bottom: 40px; }
.page-header h1 { margin: 0 0 8px; font-size: 32px; color: var(--midnight-blue); }
.page-header p { margin: 0; color: var(--text-secondary); }

.faq-list { margin-bottom: 40px; }
.faq-card {
  margin-bottom: 12px; overflow: hidden; transition: all 0.2s;
  .faq-q {
    display: flex; justify-content: space-between; align-items: center;
    padding: 16px 20px; cursor: pointer; font-weight: 500; color: var(--midnight-blue);
  }
  .faq-toggle { font-size: 20px; color: var(--medical-blue); }
  .faq-a {
    padding: 0 20px 20px; color: var(--text-secondary); font-size: 14px; line-height: 1.8;
    a { color: var(--medical-blue); }
    strong { color: var(--midnight-blue); }
  }
}

.contact-card { padding: 28px; }
.contact-card h3 { margin: 0 0 20px; color: var(--midnight-blue); }
.contact-grid {
  display: grid; grid-template-columns: repeat(2, 1fr); gap: 20px;
}
.c-label { font-size: 12px; color: var(--text-muted); margin: 0 0 4px; }
.contact-grid a, .contact-grid span { color: var(--medical-blue); font-size: 14px; }
</style>
