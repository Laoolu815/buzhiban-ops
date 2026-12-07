<template>
  <div class="help-page">
    <header class="container page-hero">
      <span class="eyebrow">帮助中心</span>
      <h1>新用户指南与帮助</h1>
      <p>查找资源、核对来源、保护隐私与准备反馈。</p>
    </header>
    <div class="container">
      <div class="card intro">
        <h2>开始之前</h2><p>本站用于学习、资源导航与同行成长，不提供面向具体患者的诊疗服务。当前公开资料以实际审核和发布状态为准。</p>
        <router-link to="/tools">临床工具库 →</router-link>
      </div>
      <ServiceGuides center="help" heading="常见问题与使用指南" />
      <div class="card intro"><h2>收藏与账户</h2><p>当前工具库收藏使用本地浏览器保存。清除浏览器数据可能导致本地收藏丢失；账号同步能力以实际功能为准。</p></div>
      <div class="card intro"><h2>联系与反馈</h2><p>目前没有核验通过的站内投稿邮箱或公开联系地址，不显示示例邮箱。请勿提供患者资料或账号凭据。通过你已确认的官方公众号查找实际可用渠道。</p><router-link to="/community">查看投稿及纠错准备 →</router-link></div>
    </div>
  </div>
</template>
<script setup lang="ts">
import ServiceGuides from '@/components/ServiceGuides.vue'
</script>
<style scoped>
.help-page{padding:40px 20px;max-width:1050px;margin:0 auto}h1{font-size:32px}h2{font-size:20px;margin-top:0}p{color:#647582;line-height:1.8}.intro{padding:22px;margin:20px 0}a{color:#173653;font-weight:600;display:inline-block;padding:8px 0}
@media(max-width:650px){.help-page{padding:24px 16px}h1{font-size:26px}}
</style>
