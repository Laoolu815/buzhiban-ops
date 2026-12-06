// Pure CSV/weekly reporting helpers. No personal identifiers required.
function parseCSV(input) {
  const rows=[]; let row=[], field='', quoted=false;
  input=input.replace(/^\uFEFF/,'');
  for(let i=0;i<input.length;i++){
    const c=input[i];
    if(c==='"'){if(quoted&&input[i+1]==='"'){field+='"';i++;}else if(quoted){quoted=false;}else if(!field){quoted=true;}else{throw Error('CSV 引号格式错误');}}
    else if(!quoted&&c===','){row.push(field);field='';}
    else if(!quoted&&(c==='\n'||c==='\r')){if(c==='\r'&&input[i+1]==='\n')i++;row.push(field);if(row.some(Boolean))rows.push(row);row=[];field='';}
    else field+=c;
  }
  if(quoted)throw Error('CSV 引号未闭合');
  row.push(field);if(row.some(Boolean))rows.push(row);
  const head=rows.shift()||[];
  if(new Set(head).size!==head.length)throw Error('重复表头');
  return rows.map((r,i)=>{if(r.length!==head.length)throw Error('第 '+(i+2)+' 行字段数错误');return Object.fromEntries(head.map((k,j)=>[k,r[j]]));});
}
function numberOrNull(v){if(v===undefined||v===null||String(v).trim()===''||String(v).trim().toUpperCase()==='NA')return null;if(!/^\d+$/.test(String(v).trim()))throw Error('非负整数格式错误: '+v);const n=Number(v);if(!Number.isSafeInteger(n))throw Error('超出安全整数');return n;}
function isoDate(s){if(!/^\d{4}-\d\d-\d\d$/.test(s||''))throw Error('日期格式必须 YYYY-MM-DD');const d=new Date(s+'T00:00:00Z');if(!Number.isFinite(d.getTime())||d.toISOString().slice(0,10)!==s)throw Error('无效日期 '+s);return d;}
function plusDays(s,n){const d=isoDate(s);d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10);}
function median(ns){if(!ns.length)return null;const a=ns.slice().sort((a,b)=>a-b),m=Math.floor(a.length/2);return a.length%2?a[m]:(a[m-1]+a[m])/2;}
function rate(rows,key){const valid=rows.filter(r=>r.read!==null&&r.read>0&&r[key]!==null);const denominator=valid.reduce((s,r)=>s+r.read,0);return {value:denominator?valid.reduce((s,r)=>s+r[key],0)/denominator:null,n:valid.length};}
function weeklyReport(articleCSV,accountCSV,start,end){
 isoDate(start);isoDate(end);if(plusDays(start,6)!==end)throw Error('请选择连续7天');
 const seen=new Set(), articles=parseCSV(articleCSV).filter(r=>r['发布日期']>=start&&r['发布日期']<=end);
 const mature=[];
 for(const r of articles){if(!r.article_id)throw Error('缺少 article_id');if(seen.has(r.article_id))throw Error('重复文章ID '+r.article_id);seen.add(r.article_id);
 if(r['统计日期']!==plusDays(r['发布日期'],7))continue;
 mature.push({type:r['栏目'],read:numberOrNull(r['T加7阅读人数']),save:numberOrNull(r['收藏次数']),share:numberOrNull(r['分享次数']),search:numberOrNull(r['搜一搜阅读人数'])});}
 const accounts=parseCSV(accountCSV).filter(r=>r['周开始']===start&&r['周结束']===end);if(accounts.length>1)throw Error('重复账号周记录');
 const a=accounts[0]||{},follow=numberOrNull(a['新增关注']),unfollow=numberOrNull(a['取消关注']);
 const tools=mature.filter(r=>/工具|临床快闪/.test(r.type||''));
 const reading=mature.map(r=>r.read).filter(v=>v!==null);
 const sr=rate(mature,'share'),cr=rate(tools,'save');
 const search=mature.map(r=>r.search).filter(v=>v!==null);
 return {start,end,published:articles.length,mature:mature.length,readMedian:median(reading),readN:reading.length,toolSaveRate:cr.value,toolN:cr.n,shareRate:sr.value,shareN:sr.n,searchReads:search.length?search.reduce((a,b)=>a+b,0):null,searchN:search.length,netFollow:follow===null||unfollow===null?null:follow-unfollow,workbenchEvents:numberOrNull(a['工作台资源打开事件数'])};
}
function formatReport(r){const f=v=>v===null?'NA':String(v),pct=v=>v===null?'NA':(v*100).toFixed(1)+'%';return ['# 运营周报 '+r.start+' 至 '+r.end,'','已登记发布记录 '+r.published+' 篇；已记录T+7窗口 '+r.mature+' 篇。','', '|指标|值|有效样本|','|---|---:|---:|','|7日阅读中位数|'+f(r.readMedian)+'|'+r.readN+'|','|工具收藏率（次数/人数）|'+pct(r.toolSaveRate)+'|'+r.toolN+'|','|分享率（次数/人数）|'+pct(r.shareRate)+'|'+r.shareN+'|','|搜一搜阅读人数合计（非去重）|'+f(r.searchReads)+'|'+r.searchN+'|','|净增关注|'+f(r.netFollow)+'|账号周记录|','|工作台资源打开事件数|'+f(r.workbenchEvents)+'|账号周记录|','','NA代表缺失；不把未成熟文章或缺失项当零。不同文章阅读人数不能合成去重月活。',''].join('\n');}

import {readFileSync} from 'node:fs';
const [start,end]=process.argv.slice(2);
try{const a=readFileSync(new URL('../文章追踪.csv',import.meta.url),'utf8');const b=readFileSync(new URL('../账号周追踪.csv',import.meta.url),'utf8');console.log(formatReport(weeklyReport(a,b,start,end)));}catch(e){console.error(e.message);process.exitCode=1;}
