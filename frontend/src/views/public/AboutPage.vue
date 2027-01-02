<template>
  <div class="v3-about">
    <div class="page-heading">
      <div class="icon-tile tone-amber"><V3Icon name="moon" /></div>
      <div>
        <h1>关于今晚不值班</h1>
        <p>青年医生的成长伙伴</p>
      </div>
    </div>

    <section class="panel">
      <h3>平台愿景</h3>
      <p>让临床工作多一份从容，让白袍生活少一份孤独。围绕青年医生的临床学习、循证资源、科研组织和职业成长，提供可以持续使用的内容与工具。</p>

      <h3>服务边界</h3>
      <p>平台包含原创通用学习及工作组织框架、公开权威资源导航和本地个人工作台。不提供患者档案、诊疗决策或医疗计算器能力。模板需按所在机构制度核对，不能替代临床专业判断及正式医疗记录。</p>

      <h3>内容来源与更新</h3>
      <p>资源卡片区分平台原创框架、已审核平台资源与第三方官方导航。外部资料请以原站版本为准；平台资源逐条登记来源、版本、适用范围与审核状态。</p>

      <h3>隐私与数据</h3>
      <p>不录入患者姓名、住院号、联系方式或其他可识别患者信息。收藏、清单、任务与笔记使用浏览器本地存储；如存储不可用，仅保留本次会话内状态。</p>

      <div class="detail-actions">
        <router-link class="secondary btn-sm" to="/">返回首页</router-link>
        <router-link class="secondary btn-sm" to="/help">帮助中心</router-link>
        <router-link class="secondary btn-sm" to="/workspace">我的工作台</router-link>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import V3Icon from '@/components/V3Icon.vue'
</script>
