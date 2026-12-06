'use strict';

/**
 * 种子数据脚本
 * 用法: node src/seeders/run.js
 * 幂等：已存在则跳过
 */

const bcrypt = require('bcryptjs');
const { sequelize } = require('../models');
const {
  User, Department, Resource, ContentCategory, Article,
} = require('../models');

// ====== 数据定义 ======

const WORKBUDDY_BASE = 'https://www.workbuddy.cn/space/d/';

const DEPARTMENTS = [
  { name: '急诊科', slug: 'emergency', description: '急诊医学科', sortOrder: 1 },
  { name: '心内科', slug: 'cardiology', description: '心血管内科', sortOrder: 2 },
  { name: '呼吸科', slug: 'respiratory', description: '呼吸与危重症医学科', sortOrder: 3 },
  { name: '消化内科', slug: 'gastroenterology', description: '消化内科', sortOrder: 4 },
  { name: '消化科', slug: 'digestive', description: '消化科（外称）', sortOrder: 5 },
  { name: '肾内科', slug: 'nephrology', description: '肾脏内科', sortOrder: 6 },
  { name: '血液科', slug: 'hematology', description: '血液内科', sortOrder: 7 },
  { name: '内分泌科', slug: 'endocrinology', description: '内分泌代谢科', sortOrder: 8 },
  { name: '感染科', slug: 'infectious', description: '感染性疾病科', sortOrder: 9 },
  { name: '神经科', slug: 'neurology', description: '神经内科', sortOrder: 10 },
  { name: '神经内科', slug: 'neurology2', description: '神经内科（二）', sortOrder: 11 },
  { name: '神经外科', slug: 'neurosurgery', description: '神经外科', sortOrder: 12 },
  { name: '骨科', slug: 'orthopedics', description: '骨科', sortOrder: 13 },
  { name: '烧伤科', slug: 'burn', description: '烧伤科', sortOrder: 14 },
  { name: '眼科', slug: 'ophthalmology', description: '眼科', sortOrder: 15 },
  { name: '产科', slug: 'obstetrics', description: '产科', sortOrder: 16 },
  { name: '儿科', slug: 'pediatrics', description: '儿科', sortOrder: 17 },
  { name: '精神科', slug: 'psychiatry', description: '精神心理科', sortOrder: 18 },
  { name: 'ICU', slug: 'icu', description: '重症医学科', sortOrder: 19 },
];

// 29 个模板
const TEMPLATES = [
  // 急诊科 4
  { dept: 'emergency', title: '过敏性休克', token: 'kB5y2PU1W4v2cpBSyawhES' },
  { dept: 'emergency', title: '急性心肌梗死', token: 'Jbfde4uLiBjurNJPlDaPZi' },
  { dept: 'emergency', title: '热射病', token: 'pFd849srslkWes2tfSeW1o' },
  { dept: 'emergency', title: '有机磷农药中毒', token: 'H5WMeXIZt8PciByh518wP3' },
  // 心内科 2
  { dept: 'cardiology', title: '急性心力衰竭', token: 'PmraKg4srGj711uS0eFvPo' },
  { dept: 'cardiology', title: '暴发性心肌炎', token: 'lgIhYHPTIXt0k41k14eQmE' },
  // 呼吸科 3
  { dept: 'respiratory', title: '急性肺栓塞', token: 'H0bUWEehKLZyoZDrleGXTY' },
  { dept: 'respiratory', title: '支气管哮喘急性发作', token: 'FF7IDAPJH3RwyfchywfAiF' },
  { dept: 'respiratory', title: '慢阻肺急性加重', token: 'n1wcch33jTP86ZRfZHTkYn' },
  // 消化内科 2
  { dept: 'gastroenterology', title: '肝性脑病', token: '5jpeQnJoPYqHMOaXMCayO7' },
  { dept: 'gastroenterology', title: '急性胰腺炎', token: 'sLpY3L1nNybQNXQiSNfidh' },
  // 消化科 1
  { dept: 'digestive', title: '急性上消化道出血', token: 'IUfL1vLXnySyRA4Dnqfq9x' },
  // 肾内科 1
  { dept: 'nephrology', title: '急性肾损伤', token: 'ucMWDwDOemCGegdxIzd9G8' },
  // 血液科 1
  { dept: 'hematology', title: '血栓性血小板减少性紫癜', token: 'B8hnEYNL3s7oB2AxsE5pdr' },
  // 内分泌科 2
  { dept: 'endocrinology', title: '甲状腺危象', token: 'NA3W9fsP19M6WxE5vxvlsd' },
  { dept: 'endocrinology', title: '高渗高血糖综合征', token: '45tlGlWVURjQejZyBmL54u' },
  // 感染科 1
  { dept: 'infectious', title: '脓毒症休克', token: 'seZVMsuTiQTx2sYCdVOLcR' },
  // 神经科 1
  { dept: 'neurology', title: '急性脑梗死', token: 'Obpqrqu25Ty6jRt9icJGXK' },
  // 神经内科 2
  { dept: 'neurology2', title: '癫痫持续状态', token: 'WNeKj1VRL3IT3nmGa0c0Hx' },
  { dept: 'neurology2', title: '重症肌无力危象', token: 'Tt9C3zv7WXxZJoUpYrU30k' },
  // 神经外科 1
  { dept: 'neurosurgery', title: '高血压性脑出血', token: '6TA4ENK3J2gHwpF4fkHGPR' },
  // 骨科 1
  { dept: 'orthopedics', title: '骨筋膜室综合征', token: '91bYW3yo0SfkTiprEXeJO4' },
  // 烧伤科 1
  { dept: 'burn', title: '重度烧伤', token: 'Kve7fIo2Lua6i7Czsa9oSO' },
  // 眼科 1
  { dept: 'ophthalmology', title: '急性闭角型青光眼', token: 'vuU9PxfmRpWnw43PxOg7zd' },
  // 产科 1
  { dept: 'obstetrics', title: '子痫', token: 'nrq4HlQlOBbNW2i2SEv7ES' },
  // 儿科 2
  { dept: 'pediatrics', title: '小儿肺炎', token: 'MfXPWLxWaBujElItle9QTC' },
  { dept: 'pediatrics', title: '热性惊厥', token: '4GNw9lqcigGRRqOJv5GU9P' },
  // 精神科 1
  { dept: 'psychiatry', title: '急性兴奋激越', token: '8lWCvl8YDi5Bj9hTq4B828' },
  // ICU 1
  { dept: 'icu', title: '重症肺炎', token: 'bwOS5EYrOoW1IrrnPxpdjr' },
];

// 速查资源（quick_reference）
const QUICK_REFERENCES = [
  { title: '室颤处理流程', subtitle: '识别呼救 → CPR → 除颤 → 用药 → 评估', token: 'XPF43rajx1fvMDFxTZdFfA', isFeatured: true },
  { title: '有机磷中毒洗消与解毒', subtitle: '结合急诊科有机磷农药中毒模板', token: 'H5WMeXIZt8PciByh518wP3' },
  { title: '热射病处理要点', subtitle: '快速降温 + 脏器支持', token: 'pFd849srslkWes2tfSeW1o' },
  { title: '急诊值班20种常用药速查表', subtitle: '值班必备药物速查', token: 'NSBMTgrN5wXFqjV4zJyh9s' },
  { title: '急诊值班20种常用药(文字版)', subtitle: '纯文本便于复制收藏', token: 'HZVPCslnHlxvuot8y4End1' },
  { title: '病程书写章节核对表', subtitle: '无外链，站内核对表', token: null },
  { title: '值班交接核对清单', subtitle: '无外链，站内清单', token: null },
];

// 句库资源（phrase_library）
const PHRASE_LIBRARIES = [
  { title: '句库(一) 通用检查+呼吸系统', subtitle: '已上线', token: 'vV6HEMgmNkMWMDeGSatPPE' },
  { title: '句库(二) 五大内科系统', subtitle: '已上线', token: 'Pi5jFBJTpyi9yQoGMsSwyw', isFeatured: true },
  { title: '句库(三) 外科系统', subtitle: '待补', token: null },
  { title: '句库(四) 妇产/儿科', subtitle: '待补', token: null },
];

// 首页快捷入口 5 项对应关系：上面 isFeatured 标记已处理

// 默认 ContentCategory 六个栏目
const CATEGORIES = [
  { slug: 'clinical-flash', name: '临床快闪', description: '工具/模板/速查资源', sortOrder: 1 },
  { slug: 'survival-guide', name: '值班生存指南', description: '值班必备生存技巧', sortOrder: 2 },
  { slug: 'white-growth', name: '白衣成长计划', description: '规培/考研/职业成长', sortOrder: 3 },
  { slug: 'night-duty-talk', name: '值班室夜话', description: '沟通/情绪/真实故事', sortOrder: 4 },
  { slug: 'white-tea-room', name: '白衣茶水间', description: '轻松一刻', sortOrder: 5 },
  { slug: 'little-gown', name: '小袍碎碎念', description: '新人视角', sortOrder: 6 },
];

// 12 周选题日历 36 篇（草稿状态）
// 格式：[week, mm/dd, title, tag, categorySlug]
const TOPIC_CALENDAR = [
  ['W01', '2026-11-30', '呼吸科合辑', '[工具]', 'clinical-flash'],
  ['W01', '2026-12-01', '值班遇家属质疑三句话', '[沟通]', 'night-duty-talk'],
  ['W01', '2026-12-02', '考研最后30天', '[成长]', 'white-growth'],
  ['W02', '2026-12-07', '句库(三)外科', '[工具]', 'clinical-flash'],
  ['W02', '2026-12-08', '病程书写七章核对表', '[工具]', 'clinical-flash'],
  ['W02', '2026-12-09', '跟带教提需求', '[沟通]', 'night-duty-talk'],
  ['W03', '2026-12-14', '急诊科合辑+科室索引', '[工具]', 'clinical-flash'],
  ['W03', '2026-12-15', '告知坏消息话术', '[沟通]', 'night-duty-talk'],
  ['W03', '2026-12-16', '读者投稿最难忘值班', '[情绪]', 'night-duty-talk'],
  ['W04', '2026-12-21', '护士交接班工具', '[工具]', 'clinical-flash'],
  ['W04', '2026-12-22', '阅读量前8科室索引补全', '[工具]', 'clinical-flash'],
  ['W04', '2026-12-23', '跨年夜怎么解释回不去', '[沟通]', 'night-duty-talk'],
  ['W05', '2026-12-28', '评分量表速查', '[工具]', 'clinical-flash'],
  ['W05', '2026-12-29', '被投诉时怎么讲清楚', '[沟通]', 'night-duty-talk'],
  ['W05', '2026-12-30', '新年第一天值班许三个愿望', '[情绪]', 'night-duty-talk'],
  ['W06', '2027-01-04', '内分泌HHS+DKA对照', '[工具]', 'clinical-flash'],
  ['W06', '2027-01-05', '用药交代速查卡', '[工具]', 'survival-guide'],
  ['W06', '2027-01-06', '值班三年学会不再急着辩解', '[成长]', 'white-growth'],
  ['W07', '2027-01-11', '句库(四)妇产/儿科', '[工具]', 'clinical-flash'],
  ['W07', '2027-01-12', '患者听不懂术语换说法', '[沟通]', 'night-duty-talk'],
  ['W07', '2027-01-13', '过年回家什么时候能独立', '[情绪]', 'white-growth'],
  ['W08', '2027-01-18', '药师视角用药交代', '[工具]', 'survival-guide'],
  ['W08', '2027-01-19', '值班前3分钟自检清单', '[工具]', 'survival-guide'],
  ['W08', '2027-01-20', '夜班说不出口的瞬间二', '[情绪]', 'night-duty-talk'],
  ['W09', '2027-01-25', '春节值班生存包', '[工具]', 'survival-guide'],
  ['W09', '2027-01-26', '春节排班怎么开口', '[沟通]', 'night-duty-talk'],
  ['W09', '2027-01-27', '规培面试第一份工作怎么选', '[成长]', 'white-growth'],
  ['W10', '2027-02-01', '急性心梗模板重发+胸痛', '[工具]', 'clinical-flash'],
  ['W10', '2027-02-02', '室颤流程复盘', '[工具]', 'clinical-flash'],
  ['W10', '2027-02-03', '春节后回病房第一句话', '[沟通]', 'night-duty-talk'],
  ['W11', '2027-02-08', '血管外科/烧伤科少见科室合辑', '[工具]', 'clinical-flash'],
  ['W11', '2027-02-09', '被误解时怎么把话说清楚', '[沟通]', 'night-duty-talk'],
  ['W11', '2027-02-10', '情人节病房过夜', '[情绪]', 'night-duty-talk'],
  ['W12', '2027-02-15', '内科句库总目录', '[工具]', 'clinical-flash'],
  ['W12', '2027-02-16', '29科室索引总表更新', '[工具]', 'clinical-flash'],
  ['W12', '2027-02-17', '三个月攒了什么季度复盘', '[成长]', 'white-growth'],
];

// ====== 种子函数 ======

async function seed() {
  console.log('🌱 开始种子数据…');

  // 1. Admin 用户
  const email = 'buzhiban@admin.dev';
  const [admin, adminCreated] = await User.findOrCreate({
    where: { email },
    defaults: {
      username: 'buzhiban_admin',
      email,
      passwordHash: await bcrypt.hash('buzhiban_dev_2026', 10),
      realName: '值班管理员',
      role: 'admin',
      bio: '今晚不值班 超级管理员',
    },
  });
  console.log(`  👤 Admin 用户 ${adminCreated ? '创建' : '已存在'}: ${admin.email}`);

  // 2. 科室
  const deptMap = {};
  for (const d of DEPARTMENTS) {
    const [dept, created] = await Department.findOrCreate({
      where: { slug: d.slug },
      defaults: d,
    });
    deptMap[d.slug] = dept.id;
    if (created) console.log(`  🏥 科室创建: ${d.name}`);
  }
  console.log(`  ✅ 科室共 ${DEPARTMENTS.length} 个`);

  // 3. ContentCategory
  const catMap = {};
  for (const c of CATEGORIES) {
    const [cat, created] = await ContentCategory.findOrCreate({
      where: { slug: c.slug },
      defaults: c,
    });
    catMap[c.slug] = cat.id;
    if (created) console.log(`  📂 栏目创建: ${c.name}`);
  }
  console.log(`  ✅ 栏目共 ${CATEGORIES.length} 个`);

  // 4. 模板资源（29 个）
  let templatesCreated = 0, templatesUpdated = 0;
  for (const t of TEMPLATES) {
    const sourceUrl = t.token ? `${WORKBUDDY_BASE}${t.token}` : null;
    const defaults = {
        type: 'template',
        title: t.title,
        departmentId: deptMap[t.dept] || null,
        sourceUrl,
        sourceOrganization: sourceUrl ? 'WorkBuddy 医学资料库' : null,
        copyrightNote: sourceUrl ? '原文版权归 WorkBuddy 医学资料库所有，本站用于临床教学框架参考。' : null,
        reviewStatus: 'source_verified',
        verifiedSource: !!sourceUrl,
        version: '1.0',
        status: 'active',
        keywords: ['病程模板', t.title],
        content: sourceUrl
          ? `【${t.title}】病程记录模板\n\n原文来源：WorkBuddy 医学资料库\n点击「原文外链」查看完整模板内容。\n\n本站持有模板框架与结构化要点，内容正文保留在源平台。`
          : `【${t.title}】病程记录模板\n\n（站内模板，内容待编辑）`,
      };
    const [resource, created] = await Resource.findOrCreate({ where: { sourceUrl }, defaults });
    if (created) templatesCreated++;
    else { await resource.update(defaults); templatesUpdated++; }
  }
  console.log(`  📋 模板 创建 ${templatesCreated} / 更新 ${templatesUpdated} / 总计 ${TEMPLATES.length}`);

  // 5. 速查资源
  let quickCreated = 0, quickUpdated = 0;
  for (const q of QUICK_REFERENCES) {
    const sourceUrl = q.token ? `${WORKBUDDY_BASE}${q.token}` : null;
    const where = sourceUrl ? { sourceUrl } : { title: q.title, type: 'quick_reference' };
    const defaults = {
        type: 'quick_reference',
        title: q.title,
        subtitle: q.subtitle,
        sourceUrl,
        sourceOrganization: sourceUrl ? 'WorkBuddy 医学资料库' : '站内自制',
        copyrightNote: sourceUrl ? '原文版权归 WorkBuddy 医学资料库所有。' : null,
        reviewStatus: 'source_verified',
        verifiedSource: true,
        version: '1.0',
        status: 'active',
        isFeatured: !!q.isFeatured,
        keywords: ['速查', q.title],
        content: sourceUrl
          ? `【${q.title}】\n\n${q.subtitle || ''}\n\n原文来源：WorkBuddy 医学资料库\n点击「原文外链」查看完整内容。`
          : `【${q.title}】\n\n${q.subtitle || ''}\n\n（站内资源，正文待编辑）`,
      };
    const [resource, created] = await Resource.findOrCreate({ where, defaults });
    if (created) quickCreated++;
    else { await resource.update(defaults); quickUpdated++; }
  }
  console.log(`  ⚡ 速查 创建 ${quickCreated} / 更新 ${quickUpdated} / 总计 ${QUICK_REFERENCES.length}`);

  // 6. 句库资源
  let phraseCreated = 0, phraseUpdated = 0;
  for (const p of PHRASE_LIBRARIES) {
    const sourceUrl = p.token ? `${WORKBUDDY_BASE}${p.token}` : null;
    const where = sourceUrl ? { sourceUrl } : { title: p.title, type: 'phrase_library' };
    const defaults = {
        type: 'phrase_library',
        title: p.title,
        subtitle: p.subtitle,
        sourceUrl,
        sourceOrganization: sourceUrl ? 'WorkBuddy 医学资料库' : null,
        copyrightNote: sourceUrl ? '原文版权归 WorkBuddy 医学资料库所有。' : null,
        reviewStatus: sourceUrl ? 'source_verified' : 'reviewed',
        verifiedSource: !!sourceUrl,
        version: '1.0',
        status: 'active',
        isFeatured: !!p.isFeatured,
        keywords: ['句库', p.title],
        content: sourceUrl
          ? `【${p.title}】\n\n${p.subtitle || ''}\n\n原文来源：WorkBuddy 医学资料库\n点击「原文外链」查看完整内容。`
          : `【${p.title}】\n\n${p.subtitle || '待补'}\n\n（句库正文待编辑）`,
      };
    const [resource, created] = await Resource.findOrCreate({ where, defaults });
    if (created) phraseCreated++;
    else { await resource.update(defaults); phraseUpdated++; }
  }
  console.log(`  💬 句库 创建 ${phraseCreated} / 更新 ${phraseUpdated} / 总计 ${PHRASE_LIBRARIES.length}`);

  // 7. 12 周选题日历（36 篇草稿 Article）
  let articleCreated = 0;
  for (const [week, date, title, tag, catSlug] of TOPIC_CALENDAR) {
    const slug = `${week.toLowerCase()}-${title.replace(/[\[\]\/\s]/g, '-')}`.replace(/-+/g, '-').replace(/^-|-$/g, '').toLowerCase();
    const [, created] = await Article.findOrCreate({
      where: { slug },
      defaults: {
        title: `${tag} ${title}`,
        slug,
        excerpt: `${week} 选题：${title}`,
        categoryId: catMap[catSlug] || null,
        authorId: admin.id,
        status: 'draft',
        reviewStatus: 'pending',
        version: 1,
        keywords: [week, tag.replace(/[\[\]]/g, ''), title],
      },
    });
    if (created) articleCreated++;
  }
  console.log(`  📅 选题草稿创建 ${articleCreated} 篇，总计 ${TOPIC_CALENDAR.length} 篇`);

  console.log('\n✅ 种子数据完成');
  console.log(`   科室: ${DEPARTMENTS.length}`);
  console.log(`   模板: ${TEMPLATES.length}`);
  console.log(`   速查: ${QUICK_REFERENCES.length}`);
  console.log(`   句库: ${PHRASE_LIBRARIES.length}`);
  console.log(`   栏目: ${CATEGORIES.length}`);
  console.log(`   选题草稿: ${TOPIC_CALENDAR.length}`);
  console.log(`   Admin: ${admin.email} / buzhiban_dev_2026`);
}

async function main() {
  try {
    await sequelize.authenticate();
    await sequelize.sync({ alter: false });
    await seed();
  } catch (err) {
    console.error('❌ 种子失败:', err.message);
    process.exit(1);
  } finally {
    await sequelize.close();
  }
}

if (require.main === module) main();

module.exports = seed;
