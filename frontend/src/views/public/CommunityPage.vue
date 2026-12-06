<template>
  <div class="community-page">
    <div class="container">
      <header class="page-header">
        <h1>同行社区</h1>
        <p>白袍之间，匿名也好、真名也罢，都欢迎来聊聊</p>
      </header>

      <div class="community-actions card">
        <h3>✍️ 投稿入口</h3>
        <p>有好用的模板？值班时摸出来的捷径？写下来投给运营团队。</p>
        <div class="cta-row">
          <router-link to="/help" class="btn-outline">先看看怎么投</router-link>
          <a href="mailto:hello@buzhiban.xx" class="btn-primary">开始投稿 →</a>
        </div>
      </div>

      <div class="community-body">
        <div class="notice card">
          <h3>📢 社区公告</h3>
          <ul>
            <li>社区话题为手动审核，通常 24 小时内处理。</li>
            <li>严禁发布药品广告、商业推广及违反医疗伦理的内容。</li>
            <li>如需匿名，请在投稿时注明"匿名发布"。</li>
          </ul>
        </div>

        <div class="topics card">
          <h3>💬 互动话题</h3>
          <div class="coming-soon">
            <p>社区话题系统正在接入中，当前所有提交均进入审核队列。</p>
            <p class="muted">—— 待审核状态说明：审核通过后将公开展示在本页。</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
// 纯展示页，暂不需要 API
</script>

<style lang="scss" scoped>
.community-page { padding: 48px 0; }
.page-header { text-align: center; margin-bottom: 36px; }
.page-header h1 { margin: 0 0 8px; font-size: 32px; color: var(--midnight-blue); }
.page-header p { margin: 0; color: var(--text-secondary); }

.community-actions {
  padding: 28px; background: linear-gradient(135deg, var(--fog-blue-gray), var(--warm-paper));
  text-align: center;
  h3 { margin: 0 0 8px; color: var(--midnight-blue); }
  p { margin: 0 0 20px; color: var(--text-secondary); }
}
.cta-row { display: flex; justify-content: center; gap: 12px; }
.btn-outline, .btn-primary {
  display: inline-block; padding: 10px 24px; border-radius: var(--radius-sm);
  text-decoration: none; font-weight: 500; font-size: 14px;
}
.btn-outline { border: 1px solid var(--medical-blue); color: var(--medical-blue); }
.btn-outline:hover { background: var(--medical-blue); color: white; text-decoration: none; }
.btn-primary { background: var(--midnight-blue); color: white; }
.btn-primary:hover { background: var(--medical-blue); text-decoration: none; }

.community-body {
  display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-top: 24px;
}
.notice, .topics { padding: 24px; }
.notice h3, .topics h3 { margin: 0 0 16px; color: var(--midnight-blue); }
.notice ul { margin: 0; padding-left: 20px; color: var(--text-secondary); font-size: 14px; }
.notice li + li { margin-top: 8px; }

.coming-soon {
  background: var(--warm-paper); border-radius: var(--radius-sm);
  padding: 24px; text-align: center;
  p { margin: 0 0 8px; color: var(--text-secondary); font-size: 14px; }
  .muted { color: var(--text-muted); font-size: 12px; margin: 0; }
}
</style>
