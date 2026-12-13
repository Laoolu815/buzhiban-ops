<template>
  <div class="about-page">
    <div class="page-title">
      <span class="eyebrow">ABOUT</span>
      <h1>你好，我是白小袍</h1>
      <p>今晚不值班是白袍研习社为年轻医生打造的综合成长平台</p>
    </div>

    <div class="columns">
      <div class="panel">
        <h2>我们是谁</h2>
        <div class="sub">白袍研习社 · 让临床工作多一份从容</div>
        <p>今晚不值班由一群来自三甲医院的规培 / 住院医 / 年轻主治医师共同打造。我们相信：让临床工作多一份从容，让白袍生活少一份孤独。</p>
      </div>
      <div class="panel">
        <h2>我们做什么</h2>
        <div class="sub">38 份模板 · 19 科室 · 23 篇学习文章</div>
        <p>🧰 临床工具库 — 病历模板 / 处置流程 / 沟通话术<br>📚 白衣学习中心 — 分阶段学习路径 + ServiceGuides 行动清单<br>🌱 成长中心 — 医患沟通 / 科研入门 / 情绪管理<br>👥 同行社区 — 值班室夜话 + 匿名投稿</p>
      </div>
    </div>

    <div class="feature-grid" style="margin-top:20px">
      <div class="feature-card"><div class="num">v1.0</div><h3>全站已上线</h3><p>2026-12-08 发布，覆盖 5 个 tab + 工具详情 + 文章详情 + 404 页面。</p></div>
      <div class="feature-card"><div class="num">38</div><h3>临床资源</h3><p>模板 / 速查 / 句库 / 站内自制。</p></div>
      <div class="feature-card"><div class="num">19</div><h3>科室目录</h3><p>急诊科到 ICU，覆盖临床主要科室。</p></div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.about-page { padding: 0; }
.page-title {
  padding: 22px 26px; background: white; border: 1px solid var(--line);
  border-radius: 18px; border-left: 6px solid var(--gold); margin-bottom: 20px;
  .eyebrow { color: var(--navy); letter-spacing: 1.5px; font-weight: 700; font-size: 12px; margin-bottom: 7px; display: block; }
  h1 { font-size: 28px; margin-bottom: 4px; }
  p { margin-top: 7px; color: var(--muted); font-size: 14px; }
}
.columns { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 18px; }
.panel {
  background: white; border: 1px solid var(--line);
  border-radius: 18px; padding: 23px; box-shadow: var(--shadow);
  h2 { font-size: 21px; }
  .sub { font-size: 13px; color: var(--muted); margin: 5px 0 15px; }
  p { font-size: 14px; color: var(--ink); line-height: 1.75; }
}
.feature-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 16px; }
.feature-card {
  background: white; border: 1px solid var(--line);
  border-radius: 16px; padding: 20px; min-height: 140px;
  box-shadow: var(--shadow);
  .num { font-size: 12px; font-weight: 700; color: var(--muted); letter-spacing: 1px; }
  h3 { margin: 9px 0 5px; font-size: 19px; }
  p { font-size: 13px; color: var(--muted); line-height: 1.6; }
}
</style>
