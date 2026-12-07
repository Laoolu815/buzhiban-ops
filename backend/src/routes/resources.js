const express = require('express');
const router = express.Router();
const { Op, cast, col, where: sqlWhere } = require('sequelize');
const publicGate = { status: 'active', reviewStatus: 'reviewed' };
const types = ['template','quick_reference','phrase_library','checklist','rating_scale','flowchart'];
const uuid = s => typeof s === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s);
function serialize(r, detail=false) {
  const x = r.toJSON ? r.toJSON() : r;
  const result = { id:x.id,type:x.type,title:x.title,subtitle:x.subtitle,department_id:x.departmentId,source_url:x.sourceUrl,source_organization:x.sourceOrganization,version:x.version,applicable_scope:x.applicableScope,keywords:x.keywords,is_featured:x.isFeatured,sort_order:x.sortOrder,review_status:x.reviewStatus };
  if(detail) Object.assign(result,{content:x.content,copyright:x.copyrightNote,source_publication_date:x.sourcePublicationDate,reviewed_at:x.reviewedAt,phrase_entries:(x.PhraseLibraryEntries||[]).map(q=>({id:q.id,system_tag:q.systemTag,title:q.title,content:q.content,sort_order:q.sortOrder}))});
  return result;
}
router.get('/', async(req,res,next)=>{
  try {
    const { Resource }=require('../models');
    const {type,department_id,keyword}=req.query;
    const page=Math.max(1,Math.min(100000,parseInt(req.query.page,10)||1));
    const page_size=Math.max(1,Math.min(100,parseInt(req.query.page_size,10)||30));
    const where={...publicGate};
    if(type){if(!types.includes(type))return res.status(400).json({error:'无效资源类型'});where.type=type;}
    if(department_id){if(!uuid(department_id))return res.status(400).json({error:'无效科室'});where.departmentId=department_id;}
    if(keyword){if(typeof keyword!=='string'||keyword.length>100)return res.status(400).json({error:'无效关键词'});const pattern='%'+keyword.trim().replace(/[\\%_]/g,m=>'\\'+m)+'%';where[Op.or]=[{title:{[Op.iLike]:pattern}},{subtitle:{[Op.iLike]:pattern}},sqlWhere(cast(col('keywords'),'text'),{[Op.iLike]:pattern})];}
    const {count,rows}=await Resource.findAndCountAll({where,order:[['isFeatured','DESC'],['sortOrder','ASC'],['title','ASC']],limit:page_size,offset:(page-1)*page_size,attributes:['id','type','title','subtitle','departmentId','sourceUrl','sourceOrganization','version','applicableScope','keywords','isFeatured','sortOrder','reviewStatus']});
    res.json({total:count,page,page_size,items:rows.map(x=>serialize(x))});
  } catch(e){next(e);}
});
router.get('/meta/types',(req,res)=>res.json([
 {value:'template',label:'病程记录模板'},{value:'quick_reference',label:'值班速查卡'},{value:'phrase_library',label:'书写句库'},{value:'checklist',label:'工作清单'},{value:'rating_scale',label:'评分量表'},{value:'flowchart',label:'处理流程'}
]));
router.get('/:id',async(req,res,next)=>{
  try{
    if(!uuid(req.params.id))return res.status(404).json({error:'资源不存在'});
    const {Resource,PhraseLibraryEntry}=require('../models');
    const r=await Resource.findOne({where:{id:req.params.id,...publicGate},include:[{model:PhraseLibraryEntry,separate:true,order:[['sortOrder','ASC']]}]});
    if(!r)return res.status(404).json({error:'资源不存在'});
    res.json(serialize(r,true));
  }catch(e){next(e);}
});
module.exports=router;
