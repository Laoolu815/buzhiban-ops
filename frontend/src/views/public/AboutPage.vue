<template>
  <div class="container about">
    <section class="hero">
      <h1>白小袍是谁</h1>
      <p class="tagline">白袍研习社的小学徒，正在规培。嘴硬心软，专业扎实，偶尔脆弱。</p>
      <p class="lead">做这个号的原因很简单：踩过的坑，不想让你再踩。</p>
    </section>

    <section class="grid about-grid">
      <div class="card box">
        <h3>我们不做的事</h3>
        <ul>
          <li><b>不用登录：</b>打开就能用，收藏只存本机浏览器</li>
          <li><b>不塞广告：</b>一个内容只指向一个去处</li>
          <li><b>不做实时客服：</b>后台留言 24 小时内回复</li>
          <li><b>不做在线支付：</b>支持走微信原生打赏</li>
          <li><b>不做行为埋点：</b>不跟踪你看了什么、点了哪里</li>
        </ul>
      </div>
      <div class="card box">
        <h3>四个触点</h3>
        <ul>
          <li><b>小红书「今晚不值班」：</b>拉新主力，每周 3–5 篇情绪图文</li>
          <li><b>订阅号「今晚不值班」：</b>内容主阵地，每周 3 篇</li>
          <li><b>服务号「不值班」：</b>服务承接，每月 4 推</li>
          <li><b>静态工作台：</b>工具交付，常驻不靠推送</li>
        </ul>
      </div>
    </section>

    <section class="box">
      <h2>更新日志</h2>
      <p class="changelog">2026-11-23 · 接入 19 个科室、29 份病程记录模板；接入速查与句库</p>
      <p class="changelog">2026-11-xx · 今晚不值班 V2.3 工程化建设完成</p>
    </section>

    <p class="motto">今晚不值班，愿你的呼叫器安静如鸡。</p>
  </div>
</template>

<style lang="scss" scoped>
.about { padding: 48px 24px; }
.hero { text-align: center; padding: 48px 0 32px; }
.hero h1 { font-size: 36px; color: var(--midnight-blue); margin-bottom: 12px; }
.tagline { font-size: 20px; color: var(--medical-blue); font-weight: 500; margin-bottom: 8px; }
.lead { color: var(--text-secondary); }
.about-grid { grid-template-columns: 1fr 1fr; }
.box { padding: 24px; }
.box ul { padding-left: 20px; }
.box li { margin-bottom: 10px; font-size: 14px; }
.box h3 { margin: 0 0 12px; color: var(--midnight-blue); }
.box h2 { color: var(--midnight-blue); }
.changelog { font-size: 13px; color: var(--text-secondary); margin: 4px 0; }
.motto { text-align: center; margin-top: 48px; font-size: 18px; color: var(--midnight-blue); font-weight: 600; }
</style>
