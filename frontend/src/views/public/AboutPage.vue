<template>
  <div class="container about">
    <section class="hero">
      <span class="eyebrow">青年医生综合成长平台</span>
      <h1>你好，我是白小袍</h1>
      <p class="tagline">让临床工作多一份从容，让白袍生活少一份孤独。</p>
      <p>白小袍是「今晚不值班」的品牌伙伴，而非真实医生或独立诊疗主体。这里面向医学生、实习医生、规培医生与青年医生，陪你从一个真实的学习问题开始。</p>
    </section>
    <section class="card box">
      <h2>为什么叫今晚不值班？</h2>
      <p>不是每个晚上都能不值班。这个名字代表一个愿望：临床工作多一点条理，学习成长少一点迷茫，白袍之外也有属于自己的生活。</p>
    </section>
    <section class="box">
      <h2>四大服务中心</h2>
      <div class="about-grid">
        <router-link v-for="s in centers" :key="s.to" :to="s.to" class="card tile"><h3>{{s.title}}</h3><p>{{s.desc}}</p><span>进入中心 →</span></router-link>
      </div>
    </section>
    <section class="card box">
      <h2>六大内容栏目</h2>
      <div class="about-grid">
        <div v-for="c in columns" :key="c.title" class="column" :style="{borderColor:c.color}"><h3>{{c.title}}</h3><p>{{c.desc}}</p></div>
      </div>
    </section>
    <section class="card box">
      <h2>我们对内容的要求</h2>
      <p>临床资料应有出处、版本和适用范围，专业内容须经相应人员审核。学习资料不替代所在医院的规范、上级医师指导及个体诊疗判断。我们不编造患者故事、专家背书或医学结论。</p>
      <p>欢迎提出选题和资源纠错建议；请勿提交患者识别信息。投稿、转载及反馈方式以实际可用渠道与授权为准。</p>
      <router-link to="/help">查看新用户指南与帮助 →</router-link>
    </section>
    <p class="motto">愿你的呼叫器安静如鸡。</p>
  </div>
</template>

<script setup lang="ts">
const centers = [
  {title:'临床工具库',desc:'病程模板、速查与书写句库；核对来源及版本。',to:'/tools'},
  {title:'白衣学习中心',desc:'按职业阶段组织学习问题与阅读方法。',to:'/learn'},
  {title:'青年医生成长中心',desc:'临床能力、科研学习与职业发展。',to:'/grow'},
  {title:'白袍同行社区',desc:'同行交流、选题、共创与纠错指引。',to:'/community'},
]
const columns = [
  {title:'临床快闪',desc:'临床实用工具与资料。',color:'#5C9A96'},
  {title:'值班生存指南',desc:'值班、交班、查房与轮转。',color:'#377DA8'},
  {title:'白衣成长计划',desc:'医学学习、科研与职业成长。',color:'#B28A47'},
  {title:'值班室夜话',desc:'职业体验、沟通与生活。',color:'#9C89B8'},
  {title:'白衣茶水间',desc:'同行交流、投稿及共创。',color:'#D68D85'},
  {title:'小袍碎碎念',desc:'品牌日常及温暖陪伴。',color:'#173653'},
]
</script>

<style scoped>
.about{padding:36px 24px;max-width:1100px;margin:0 auto}
.hero{background:#173653;color:#fff;padding:36px 28px;border-radius:24px;text-align:center;margin-bottom:24px}
.hero h1{font-size:34px;color:#fff;margin:12px 0}.eyebrow{color:#FFC857;font-weight:600;font-size:13px}
.tagline{font-size:19px;font-weight:600;color:#fff}.hero p{line-height:1.75;max-width:720px;margin:12px auto}
.about-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}
.box{padding:24px;margin:20px 0}.box h2,.tile h3,.column h3{color:#173653;margin-top:0}
.box p{line-height:1.75;color:#243746}.tile{padding:20px;display:block;color:inherit;text-decoration:none}.tile span{color:#173653;font-weight:600}
.column{border-left:4px solid;padding:12px 16px;background:#F3F6F8;border-radius:8px}.column p{margin-bottom:0}
.motto{text-align:center;color:#173653;font-weight:600;margin:36px 0}
@media(max-width:650px){.about{padding:20px 16px}.hero{padding:24px 18px}.hero h1{font-size:26px}.about-grid{grid-template-columns:1fr}.box{padding:18px}}
</style>
