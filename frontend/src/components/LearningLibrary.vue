<template>
  <section class="learning-library" aria-labelledby="library-title">
    <h2 id="library-title">专科学习与科研资料库</h2>
    <p class="muted">只展示已完成审核与发布确认的资料。指南入口用于学习原文，不替代临床判断。</p>
    <div class="filters" role="group" aria-label="资料分类">
      <button v-for="k in kinds" :key="k" :class="{active:kind===k}" :aria-pressed="kind===k" @click="select(k)">{{k}}</button>
    </div>
    <form class="search" @submit.prevent="load(1)">
      <input v-model.trim="keyword" maxlength="100" aria-label="搜索学习资料" placeholder="搜索专科、指南或科研主题">
      <button type="submit">搜索</button>
    </form>
    <p v-if="loading" role="status">正在加载资料…</p>
    <p v-else-if="error" role="alert">资料加载失败。<button @click="load(page)">重试</button></p>
    <div v-else-if="!items.length" class="empty">当前分类暂无已发布资料，可切换分类或查看下方学习方法。</div>
    <div v-else class="library-grid">
      <router-link v-for="a in items" :key="a.id" :to="'/learn/article/'+a.id" class="library-card card">
        <small>{{kind}} · {{a.published_at?.slice(0,10) || '发布日期未登记'}}</small>
        <h3>{{a.title.replace(/^\[.+?\]\s*/, '')}}</h3><p>{{a.excerpt}}</p><span>查看原文索引与学习任务 →</span>
      </router-link>
    </div>
    <div v-if="!loading&&!error&&total>0" class="pagination">
      <button :disabled="page<=1" @click="load(page-1)">上一页</button><span>{{page}} / {{Math.max(1,Math.ceil(total/size))}} 页 · {{total}} 条</span><button :disabled="page*size>=total" @click="load(page+1)">下一页</button>
    </div>
  </section>
</template>
<script setup lang="ts">
import {ref,onMounted} from 'vue'
import api from '@/api/client'

// 后端 /public/articles?kind=xxx 不支持（V2.6 kind filter 未部署），
// 前端按 category slug 过滤：
//   专科学习 → clinical-flash（临床快闪，14 篇）
//   指南导航 → survival-guide（值班生存指南，4 篇）
//   科研入门 → white-growth（白衣成长计划，5 篇）
const kindToCategory: Record<string, string> = {
  '专科学习': 'clinical-flash',
  '指南导航': 'survival-guide',
  '科研入门': 'white-growth',
}

const kinds=['专科学习','指南导航','科研入门']
const kind=ref(kinds[0])
const keyword=ref('')
const items=ref<{id:string;title:string;excerpt:string;published_at?:string}[]>([])
const loading=ref(false),error=ref(false),page=ref(1),total=ref(0)
const size=9
let request=0
let cachedAllArticles: any[] = []

function select(k:string){kind.value=k;keyword.value='';load(1)}

async function load(p:number){
  const token=++request; loading.value=true; error.value=false; page.value=p
  try {
    // 懒加载缓存
    if (!cachedAllArticles.length) {
      const data: any = await api.get('/public/articles', { params: { page_size: 36 } })
      cachedAllArticles = Array.isArray(data) ? data : (data?.items || [])
    }
    if (token !== request) return

    const targetSlug = kindToCategory[kind.value]
    let pool = cachedAllArticles.filter((a: any) => {
      const c = a.category
      const slug = typeof c === 'object' ? c?.slug : c
      return slug === targetSlug
    })

    // keyword 前端过滤（title + excerpt）
    const kw = keyword.value.trim()
    if (kw) {
      pool = pool.filter(a =>
        (a.title || '').includes(kw) ||
        (a.excerpt || a.summary || '').includes(kw)
      )
    }

    // 前端分页
    total.value = pool.length
    const start = (page.value - 1) * size
    items.value = pool.slice(start, start + size)
  } catch {
    if (token === request) { error.value = true; items.value = []; total.value = 0 }
  } finally {
    if (token === request) loading.value = false
  }
}
onMounted(()=>load(1))
</script>
<style scoped>
.learning-library{margin:32px 0;padding:24px;background:#fff;border:1px solid #E0E8ED;border-radius:20px}.learning-library h2{color:#173653;margin:0 0 8px}.muted{color:#647582;font-size:14px}.filters,.search,.pagination{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin:16px 0}.filters button,.pagination button,.search button{min-height:44px;padding:8px 16px;border:1px solid #D8E4E9;border-radius:10px;background:#fff;color:#173653;cursor:pointer}.filters .active,.search button{background:#173653;color:white}.search input{min-width:0;flex:1;padding:12px;border:1px solid #D8E4E9;border-radius:10px}.library-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}.library-card{display:block;padding:18px;color:#243746;text-decoration:none;border:1px solid #E0E8ED;border-radius:14px}.library-card small{color:#647582}.library-card h3{font-size:17px;color:#173653}.library-card p{font-size:14px}.library-card span{font-size:13px;color:#377DA8}.empty{padding:24px;background:#F5F2EA;border-radius:12px;color:#647582}.pagination{justify-content:center}.pagination button:disabled{opacity:.45;cursor:default}@media(max-width:800px){.library-grid{grid-template-columns:1fr}.learning-library{padding:16px}}
</style>
