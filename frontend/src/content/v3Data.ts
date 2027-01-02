/* 今晚不值班 V3 资源目录（平台原创通用学习/组织框架 + 官方资源导航）
   来源：design-v3/data.js。原创条目仅作学习与工作组织用途，不替代临床判断。 */

export interface V3Item {
  id: string
  group: string
  type: string
  title: string
  desc: string
  tags?: string[]
  kind?: 'checklist' | 'template' | 'article' | 'api-resource' | 'api-article'
  items?: string[]
  body?: string | string[]
  source?: string
  url?: string
  code?: string
  brand?: string
}

export interface V3Module {
  id: string
  title: string
  desc: string
  icon: string
  tone: string
}

export const CATALOG: V3Item[] = [
  { id: 't-handover', group: 'tools', type: '工作清单', title: '交班前自查清单', desc: '梳理已完成事项、待跟进任务与交接对象。适用于学习和工作组织。', tags: ['交班', '值班', '记录'], kind: 'checklist', items: ['确认所有待跟进事项已在授权工作系统登记', '核对交接任务的责任人与时间安排', '确认未完成事项及请示路径', '与接班人员确认关键信息', '按照本院规范完成交班记录'], source: '平台原创 · 通用学习框架' },
  { id: 't-record', group: 'tools', type: '空白模板', title: '病程七章学习核对表', desc: '时间线、问题、依据、计划、沟通、交接和反向阅读。', tags: ['病程', '文书', '交班'], kind: 'template', body: '【学习自查框架】\n1. 时间线：[学习时应核对的时间点]\n2. 当前问题：[待理解的问题]\n3. 依据：[学习资料及出处]\n4. 下一步：[待核实的问题]\n5. 沟通：[学习关注点]\n6. 交接：[信息完整性]\n7. 反向阅读：[是否清楚、是否可核对]\n\n仅为教学记录框架，不替代病历、医嘱或本院规范。', source: '平台原创 · 通用学习框架' },
  { id: 't-shift', group: 'tools', type: '工作清单', title: '值班前个人准备', desc: '用简单的清单完成个人准备和工作交接。', tags: ['值班', '个人准备'], kind: 'checklist', items: ['确认排班及交班时间', '确认工作场所与负责人联系途径', '检查个人工作用品', '查阅本院相关制度', '安排休息和饮食'], source: '平台原创 · 通用学习框架' },
  { id: 't-communication', group: 'tools', type: '沟通句库', title: '把沟通说清楚', desc: '事实确认、复述理解和下一步安排的通用表达。', tags: ['沟通', '交代', '复述'], kind: 'template', body: '先确认：您现在最想了解的是哪一部分？\n说明事实：目前能够确认的信息是……\n说明边界：这部分还需要核对，我暂时不能给出结论。\n说明下一步：接下来需要确认的是……\n复述确认：为了确认我们理解一致，您能说一下接下来准备怎么做吗？\n\n具体沟通按真实情况、权限及机构流程调整。', source: '平台原创 · 沟通练习' },
  { id: 't-learning', group: 'tools', type: '空白模板', title: '每日学习复盘', desc: '从一个问题出发，记录学习来源和下一步。', tags: ['笔记', '复盘', '学习'], kind: 'template', body: '今日学习问题：\n资料出处及日期：\n我能够解释的内容：\n仍不确定的地方：\n下次复习的行动：\n\n请勿填写患者姓名、住院号或可识别信息。', source: '平台原创 · 学习框架' },
  { id: 't-literature', group: 'research', type: '科研模板', title: '文献阅读笔记', desc: '研究问题、设计、主要结果和局限的结构化笔记。', tags: ['文献', '科研', '阅读'], kind: 'template', body: '文献标题：\nDOI / PMID：\n研究问题：\n研究设计及人群：\n主要结局：\n结果（注明原文数据）：\n局限性与适用范围：\n我的待核实问题：\n\n不要编造结果或缺失数据。', source: '平台原创 · 科研学习框架' },
  { id: 't-question', group: 'research', type: '科研模板', title: '研究问题整理卡', desc: '先定义问题，再寻找适合的设计与证据。', tags: ['科研', '选题', 'PICO'], kind: 'template', body: '研究问题：\n目标研究人群：\n研究关注因素或干预：\n比较对象（如适用）：\n主要结局：\n已有证据及空白：\n可行性与伦理待核实事项：', source: '平台原创 · 科研学习框架' },
  { id: 't-project', group: 'research', type: '工作清单', title: '研究项目启动自查', desc: '梳理研究方案、团队分工、伦理和数据权限。', tags: ['科研', '伦理', '项目'], kind: 'checklist', items: ['明确研究问题与方案责任人', '梳理已有证据与研究可行性', '咨询所在机构伦理及审批要求', '明确合法授权与数据保护安排', '建立版本和研究记录管理'], source: '平台原创 · 项目组织框架' },
  { id: 'l-rotation', group: 'learn', type: '规培住院医', title: '轮转第一周学习计划', desc: '用一周建立学习目标、资料入口与反馈节奏。', tags: ['规培', '轮转', '住院医'], kind: 'article', body: ['了解科室学习目标与带教安排，记录自己的学习问题。', '选择一个高频问题，从权威来源开始阅读，并列出不确定之处。', '和带教者确认学习难点，按学习进展调整计划。', '每周复盘一次，记录下一周可执行的行动。'], source: '平台原创 · 学习方法' },
  { id: 'l-student', group: 'learn', type: '医学生', title: '从一个临床问题开始', desc: '学会提问、查找资料并形成可复述的学习记录。', tags: ['实习', '医学生', '学习'], kind: 'article', body: ['把问题写成一句清楚的学习目标。', '记录教材、指南或文献的标题、版本和出处。', '尝试用自己的语言解释，并请老师核对。', '避免保存或上传患者个人资料。'], source: '平台原创 · 学习方法' },
  { id: 'l-evidence', group: 'learn', type: '青年主治', title: '建立循证阅读习惯', desc: '关注研究适用人群、证据来源和版本变化。', tags: ['指南', '循证', '文献', '主治'], kind: 'article', body: ['先区分原始研究、综述和指南的用途。', '核对来源、发布时间、研究对象和主要局限。', '把不确定性留在笔记中，不直接把摘要结论当作诊疗指令。', '在正式应用前查阅原始资料及所在机构要求。'], source: '平台原创 · 学习方法' },
  { id: 'g-quarter', group: 'grow', type: '职业规划', title: '我的季度成长目标', desc: '给临床能力、科研学习与白袍生活各留一个行动。', tags: ['成长', '规划', '季度'], kind: 'template', body: '本季度一个临床学习目标：\n一个科研学习目标：\n一个生活或休息目标：\n可获得的支持：\n每周行动：\n月末复盘时间：', source: '平台原创 · 职业成长' },
  { id: 'g-feedback', group: 'grow', type: '临床沟通', title: '如何向带教者请求反馈', desc: '把笼统的评价变成具体、可执行的学习建议。', tags: ['成长', '带教', '反馈'], kind: 'article', body: ['选一个明确的学习场景，提前整理问题。', '描述自己做过的学习尝试和仍不理解的地方。', '请求一到两条具体的行动建议。', '约定后续复盘时间。'], source: '平台原创 · 职业成长' },
  { id: 'g-rest', group: 'grow', type: '白袍生活', title: '给值班生活留一点空间', desc: '从休息、同伴支持和可持续的个人安排开始。', tags: ['成长', '休息', '生活'], kind: 'article', body: ['根据排班和实际条件安排个人休息。', '面对困难时，选择可信任的人或机构支持渠道。', '把能执行的一个小行动写入计划，而不追求一次解决所有问题。'], source: '平台原创 · 职业成长' },
  { id: 'c-story', group: 'community', type: '共创指南', title: '怎样分享一段同行经历', desc: '尊重真实经验、授权与患者隐私。', tags: ['投稿', '故事', '同行'], kind: 'article', body: ['只分享自己有权分享的内容。', '避免姓名、影像、住院号或能够组合识别患者的细节。', '明确个人经历的适用边界，不将个体经验推广为诊疗结论。', '正式公开前完成必要审核、授权以及机构规定的检查。'], source: '平台原创 · 共创规范' },
  { id: 'c-correction', group: 'community', type: '共创指南', title: '发现资源问题，怎样记录纠错', desc: '以资源标题、版本和具体问题建立线索。', tags: ['纠错', '资源', '反馈'], kind: 'template', body: '资源名称：\n资源版本或发布日期：\n问题位置：\n问题描述：\n可供查证的来源：\n建议修订：\n\n不填写患者资料。此模板只供本地整理，未提交后台。', source: '平台原创 · 共创规范' },
]

export const LINKS: V3Item[] = [
  { id: 'r-pubmed', group: 'directory', type: '文献检索', title: 'PubMed', desc: '生物医学文献检索，查看摘要及原文入口。', url: 'https://pubmed.ncbi.nlm.nih.gov/', code: 'PM', brand: '#1d5372', tags: ['文献', '医学', '检索', '科研'], source: '美国国立医学图书馆 NLM' },
  { id: 'r-pmc', group: 'directory', type: '文献检索', title: 'PubMed Central', desc: '查找可公开阅读的生物医学全文资料。', url: 'https://pmc.ncbi.nlm.nih.gov/', code: 'PC', brand: '#426b65', tags: ['全文', '医学', '文献'], source: '美国国立医学图书馆 NLM' },
  { id: 'r-ncbi', group: 'directory', type: '文献检索', title: 'NCBI 数据库', desc: '从统一入口查找 NLM 及 NCBI 的相关数据库。', url: 'https://www.ncbi.nlm.nih.gov/search/', code: 'NC', brand: '#3c5b85', tags: ['数据库', '研究', '生物医学'], source: '美国国立医学图书馆 NLM' },
  { id: 'r-who', group: 'directory', type: '指南与规范', title: 'WHO 指南', desc: '浏览世界卫生组织发布的指南与相关资料。', url: 'https://www.who.int/publications/who-guidelines', code: 'W', brand: '#247a8a', tags: ['指南', '循证', '公共卫生'], source: '世界卫生组织 WHO' },
  { id: 'r-ct', group: 'directory', type: '研究登记', title: 'ClinicalTrials.gov', desc: '检索临床研究登记与研究结果信息。', url: 'https://clinicaltrials.gov/', code: 'CT', brand: '#4d648b', tags: ['科研', '试验', '注册'], source: '美国国立医学图书馆 NLM' },
  { id: 'r-chictr', group: 'directory', type: '研究登记', title: '中国临床试验注册中心', desc: '通过 WHO 登记中心目录访问 ChiCTR 官方入口。', url: 'https://www.who.int/tools/clinical-trials-registry-platform/network/primary-registries/chinese-clinical-trial-registry-%28chictr%29', code: '中', brand: '#a58144', tags: ['中国', '科研', '试验', '注册'], source: 'WHO 注册中心目录' },
  { id: 'r-equator', group: 'directory', type: '科研工具', title: 'EQUATOR Network', desc: '按研究类型检索报告规范与写作清单。', url: 'https://equator-network.org/reporting-guidelines/index.html', code: 'EQ', brand: '#665c82', tags: ['科研', '论文', '报告规范', 'CONSORT'], source: 'EQUATOR Network' },
  { id: 'r-zotero', group: 'directory', type: '科研工具', title: 'Zotero', desc: '收集、整理与引用文献的研究工具。', url: 'https://www.zotero.org/', code: 'Z', brand: '#985653', tags: ['科研', '文献管理', '参考文献'], source: 'Zotero 官方网站' },
]

export const ALL_RESOURCES: V3Item[] = [...CATALOG, ...LINKS]

export const MODULES: V3Module[] = [
  { id: 'tools', title: '临床工具库', desc: '空白模板、清单、沟通表达', icon: 'tool', tone: 'blue' },
  { id: 'directory', title: '医学资源导航', desc: '文献、指南、研究与数据库', icon: 'globe', tone: 'teal' },
  { id: 'learn', title: '白衣学习中心', desc: '从医学生到青年主治', icon: 'book', tone: 'indigo' },
  { id: 'research', title: '科研助手', desc: '文献阅读、选题与研究组织', icon: 'flask', tone: 'amber' },
  { id: 'grow', title: '职业成长', desc: '临床能力、规划与白袍生活', icon: 'growth', tone: 'teal' },
  { id: 'community', title: '同行社区', desc: '共创主题、投稿与反馈', icon: 'users', tone: 'rose' },
]

export const MODULE_NOTICES: Record<string, string> = {
  tools: '所有清单和模板仅用于学习、自查与工作组织，不替代病历、医嘱、医院制度或临床决策。请勿填写可识别患者信息。',
  directory: '这里仅提供合法公开的官方资源入口，不复制付费数据库内容。外部资源可用性、内容版本及访问权限以原站为准。',
  learn: '按身份和学习阶段筛选，从日常问题出发形成持续学习记录。',
  research: '工具用于学习和研究组织；正式研究须遵守机构伦理、数据权限与研究规范。',
  grow: '职业成长内容为通用方法，不承诺考核、晋升或其他结果。',
  community: '社区内容为同行经验分享与共创主题，不构成诊疗建议；公开投稿需完成审核与隐私检查。',
}

export const findLocal = (id: string) => ALL_RESOURCES.find(r => r.id === id)
export const moduleFor = (id: string) => MODULES.find(m => m.id === id)
export const moduleCount = (id: string) => ALL_RESOURCES.filter(r => r.group === id).length
