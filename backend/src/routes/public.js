const express = require('express');
const router = express.Router();

// 健康检查 / 版本
router.get('/meta/version', (req, res) => {
  res.json({
    site_name: '今晚不值班',
    tagline: '让临床工作多一份从容，让白袍生活少一份孤独',
    version: '2.3.0',
    build_date: new Date().toISOString().slice(0, 10),
    disclaimer: '模板和速查仅为教学参考框架，诊疗以最新指南、药品说明书、所在医院规范及上级医师意见为准。',
    // 公开资源统计（实时查询）
  });
});

// 获取所有已发布/已审核的科室
router.get('/departments', async (req, res, next) => {
  try {
    const { Department, Resource } = require('../models');
    const depts = await Department.findAll({
      where: { isActive: true },
      order: [['sortOrder', 'ASC'], ['name', 'ASC']],
      attributes: ['id', 'name', 'slug', 'description', 'icon', 'sortOrder'],
    });
    // 附带每个科室的模板数量
    const counts = await Resource.findAll({
      attributes: ['departmentId', [require('sequelize').fn('COUNT', require('sequelize').col('id')), 'cnt']],
      where: { type: 'template', status: 'active', reviewStatus: 'reviewed' },
      group: ['department_id'],
      raw: true,
    });
    const countMap = Object.fromEntries(counts.map(c => [c.departmentId, parseInt(c.cnt, 10)]));
    res.json(depts.map(d => ({ ...d.toJSON(), template_count: countMap[d.id] || 0 })));
  } catch (e) { next(e); }
});

// 获取首页快捷入口资源
router.get('/quickstart', async (req, res, next) => {
  try {
    const { Resource } = require('../models');
    const quicks = await Resource.findAll({
      where: { isFeatured: true, status: 'active', reviewStatus: 'reviewed' },
      order: [['sortOrder', 'ASC']],
      attributes: ['id', 'type', 'title', 'subtitle', 'sourceUrl', 'keywords', 'sortOrder'],
    });
    res.json(quicks.map(q=>{const x=q.toJSON();return {...x,source_url:x.sourceUrl,sort_order:x.sortOrder};}));
  } catch (e) { next(e); }
});

// 获取品牌信息（不敏感）
router.get('/brand', (req, res) => {
  res.json({
    logo: '/assets/logo.svg',
    mascot: '/assets/baixiaopao.png',
    colors: {
      midnight_blue: '#173653',
      medical_blue: '#377DA8',
      warm_paper: '#F5F2EA',
      warm_yellow: '#FFC857',
      fog_blue_gray: '#D8E4E9',
      clinical_green: '#5C9A96',
      growth_purple: '#9C89B8',
      life_coral: '#D68D85',
    },
  });
});

// 首页已发布文章（公开接口，不要求登录或管理后台权限）
router.get('/articles', async (req, res, next) => {
  try {
    const { Article, ContentCategory } = require('../models');
    const { page = 1, page_size = 6 } = req.query;
    const limit = Math.min(Math.max(parseInt(page_size, 10) || 6, 1), 50);
    const { count, rows } = await Article.findAndCountAll({
      where: { status: 'published' },
      include: [{ model: ContentCategory, attributes: ['id', 'name', 'slug'] }],
      order: [['published_at', 'DESC'], ['updated_at', 'DESC']],
      limit,
      offset: (Math.max(parseInt(page, 10) || 1, 1) - 1) * limit,
    });
    res.json({ total: count, items: rows });
  } catch (e) { next(e); }
});

// 单篇文章详情（公开）
router.get('/articles/:id', async (req, res, next) => {
  try {
    const { Article, ContentCategory } = require('../models');
    const a = await Article.findOne({
      where: { id: req.params.id, status: 'published' },
      include: [{ model: ContentCategory, attributes: ['id', 'name', 'slug'] }],
    });
    if (!a) return res.status(404).json({ error: '文章不存在或未发布' });
    res.json(a);
  } catch (e) { next(e); }
});

// 社区公开话题（已审核通过的）
router.get('/community', async (req, res, next) => {
  try {
    const { CommunityPost, User } = require('../models');
    const { page = 1, page_size = 20, category } = req.query;
    const where = { status: 'published', parentId: null };
    if (category) where.category = category;
    const limit = Math.min(Math.max(parseInt(page_size, 10) || 20, 1), 50);
    const { count, rows } = await CommunityPost.findAndCountAll({
      where,
      include: [{ model: User, attributes: ['id', 'username', 'realName', 'role'], required: false }],
      order: [['published_at', 'DESC']],
      limit,
      offset: (Math.max(parseInt(page, 10) || 1, 1) - 1) * limit,
    });
    res.json({ total: count, items: rows });
  } catch (e) { next(e); }
});

// 兼容前端 /api/public/resources；与 /api/resources 使用同一套查询逻辑
router.use('/resources', require('./resources'));

module.exports = router;
