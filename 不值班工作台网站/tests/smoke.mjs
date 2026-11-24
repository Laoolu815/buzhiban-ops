import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const script=html.match(/<script>([\s\S]*?)<\/script>/)[1];
const els=new Map(),store=new Map();
const document={getElementById(id){if(!els.has(id))els.set(id,{innerHTML:'',textContent:'',hidden:true,addEventListener(){},classList:{add(){},remove(){},toggle(){}},scrollIntoView(){}});return els.get(id)},addEventListener(){},querySelectorAll(){return []}};
const window={location:{hash:'#/tools'},scrollTo(){},addEventListener(){}};
const localStorage={getItem(k){return store.get(k)||null},setItem(k,v){store.set(k,v)}};
const api=new Function('document','window','localStorage',script+'\nreturn {allResources,templateCatalog,renderResources,loadSaved,saveSaved,resourceId};')(document,window,localStorage);
assert.equal(api.templateCatalog.reduce((n,d)=>n+d.items.length,0),29);
assert.equal(api.templateCatalog.length,19);
assert.equal(new Set(api.allResources().map(x=>x.u)).size,api.allResources().length);
for(const [q,terms] of [['心梗',['急性心肌梗死']],['脑卒中',['急性脑梗死','高血压性脑出血']],['神经科',['癫痫持续状态','急性脑梗死']],['copd',['慢阻肺急性加重']],['热射病处理',['热射病']],['不存在的资源ABC',['暂无匹配资源']]]){
 api.renderResources(q);for(const t of terms)assert.ok(document.getElementById('search-results').innerHTML.includes(t),q+' missing '+t);
}
const first=api.allResources()[0];api.saveSaved(['q1',api.resourceId(first.u)]);api.renderResources('');
assert.equal(api.loadSaved().length,2);assert.ok(document.getElementById('resource-saved').innerHTML.includes(first.t));
console.log('9 groups passed (mock DOM; not a browser or link test)');
