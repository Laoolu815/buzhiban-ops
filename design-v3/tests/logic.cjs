/* No browser runtime required. Tests catalogue, HTML generation, route and storage logic with a small DOM stub. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),listeners={},mem={};
const createEl=()=>({innerHTML:'',textContent:'',dataset:{},style:{},open:false,isConnected:true,classList:{add(){},remove(){},toggle(){}},focus(){},querySelector(){return null},addEventListener(k,v){listeners[k]=v},showModal(){this.open=true},close(){this.open=false},append(){},remove(){}});
const els=Object.fromEntries(['app','toast','detail','dialog-content','notes-text','draft-text','check-count','check-progress','main'].map(x=>[x,createEl()]));
const loc={hash:''};const context=vm.createContext({console,URL,URLSearchParams,location:loc,window:{scrollTo(){},addEventListener(k,v){listeners[k]=v}},document:{getElementById:id=>els[id]||null,addEventListener(k,v){listeners[k]=v},activeElement:createEl(),querySelector(){return null}},localStorage:{getItem:k=>mem[k]||null,setItem:(k,v)=>mem[k]=v},setTimeout:()=>1,clearTimeout(){},confirm:()=>true,Blob,Math,JSON,Date});
for(const file of ['data.js','app.js'])vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),context);
const run=s=>vm.runInContext(s,context);
assert.equal(run('ALL_RESOURCES.length'),24);assert.equal(run('new Set(ALL_RESOURCES.map(r=>r.id)).size'),24);assert.equal(run('LINKS.length'),8);
assert(run('CATALOG.every(r=>r.title&&r.desc&&r.source&&Array.isArray(r.tags)&&moduleFor(r.group)&&(r.kind==="checklist"?r.items.length>0:r.kind==="article"?Array.isArray(r.body):typeof r.body==="string"))'));
assert(run('LINKS.every(r=>r.url.startsWith("https://")&&r.source&&r.title)'));
assert.equal((els.app.innerHTML.match(/class="module-card"/g)||[]).length,6);
for(const route of ['tools','directory','learn','research','grow','community','workspace','about','search?q=%E6%96%87%E7%8C%AE']){loc.hash='#'+route;run('route()');assert(els.app.innerHTML.includes('<h1>'),route);}
assert((els.app.innerHTML.match(/class="resource-card"/g)||[]).length>=3);
run('filter="文献检索"; render()');assert.equal((els.app.innerHTML.match(/class="resource-card"/g)||[]).length,3);
run('toggleFavorite("t-handover");');assert(run('state.favorites.includes("t-handover")'));assert(JSON.parse(mem.buzhiban_v3_preview_1).favorites.includes('t-handover'));
run('detail(get("t-handover"))');assert(els.detail.open);assert(els['dialog-content'].innerHTML.includes('交班前自查清单'));
const checkbox={dataset:{action:'check-item',id:'t-handover',index:'0'},checked:true,closest:()=>createEl()};listeners.change({target:checkbox});assert.equal(els['check-count'].textContent,1);
assert(JSON.parse(mem.buzhiban_v3_preview_1).checks['t-handover'].includes(0));
run('detail(get("t-handover"),true)');assert(els['dialog-content'].innerHTML.includes('data-index="0" checked'));
run('detail(get("t-record"),true)');assert(els['dialog-content'].innerHTML.includes('学习自查框架'));
run('detail(get("r-pubmed"),true)');assert(els['dialog-content'].innerHTML.includes('https://pubmed.ncbi.nlm.nih.gov/'));
els.detail.close();run('state.tasks.push({id:"qa1",text:"阅读练习",done:false});persist();');listeners.change({target:{dataset:{action:'task-done',id:'qa1'},checked:true}});assert(run('state.tasks[0].done'));
els['notes-text'].value='测试学习笔记';listeners.click({target:{closest:()=>({dataset:{action:'save-notes'}})}});assert.equal(JSON.parse(mem.buzhiban_v3_preview_1).notes,'测试学习笔记');
els['draft-text'].value='测试反馈';listeners.click({target:{closest:()=>({dataset:{action:'save-draft'}})}});assert.equal(JSON.parse(mem.buzhiban_v3_preview_1).draft,'测试反馈');
loc.hash='#workspace';run('route()');assert(els.app.innerHTML.includes('阅读练习'));assert(els.app.innerHTML.includes('交班前自查清单'));assert(els.app.innerHTML.includes('测试学习笔记'));
assert.equal(run('E("<script>")'),'&lt;script&gt;');
console.log('PASS: 24 unique records, 8 HTTPS links, all page routes, search and filter, favourite persistence, checklist update, detail templates, tasks, notes, draft, and HTML escaping (DOM stub).');
