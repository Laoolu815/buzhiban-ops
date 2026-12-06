const express = require('express');
const router = express.Router();
const { Op } = require('sequelize');
const role = require('../middleware/role');

// —— 运营驾驶舱 Dashboard（ops+admin） ——
router.get('/dashboard', role(['ops', 'admin']), async (req, res, next) => {
  try {
    const { Article, Resource, AuditLog, PublishSchedule, UserFeedback } = require('../models');
    const app = require('../app');
    const [
      articleCounts, resourceCounts, pendingAudit, pendingSchedule, pendingFeedback,
    ] = await Promise.all([
      Article.findAll({ group: ['status'], attributes: ['status', [require('sequelize').fn('COUNT', require('sequelize').col('id')), 'cnt']], raw: true }),
      Resource.findAll({ group: ['review_status'], attributes: ['review_status', [require('sequelize').fn('COUNT', require('sequelize').col('id')), 'cnt']], raw: true }),
      Article.count({ where: { status: ['pending_review', 'reviewing'] } }),
      PublishSchedule.count({ where: { status: 'scheduled', scheduledDate: { [Op.gte]: new Date() } } }),
      UserFeedback.count({ where: { status: 'open' } }),
    ]);

    const articleMap = Object.fromEntries(articleCounts.map(a => [a.status, parseInt(a.cnt, 10)]));
    const resourceMap = Object.fromEntries(resourceCounts.map(a => [a.review_status, parseInt(a.cnt, 10)]));

    res.json({
      articles: { total: Object.values(articleMap).reduce((s, v) => s + v, 0), ...articleMap },
      resources: { total: Object.values(resourceMap).reduce((s, v) => s + v, 0), ...resourceMap },
      pending_audit: pendingAudit,
      pending_schedule: pendingSchedule,
      pending_feedback: pendingFeedback,
      ops_metrics: {
        visitors_24h: app.uniqueVisitorCount ? app.uniqueVisitorCount() : 0,
        published_articles: articleMap.published || 0,
        reviewed_resources: resourceMap.reviewed || 0,
        pending_audit: pendingAudit,
        pending_feedback: pendingFeedback,
      },
    });
  } catch (e) { next(e); }
});

// —— 内容管理（editor/reviewer/ops/admin）——
router.get('/articles', role(['editor', 'reviewer', 'ops', 'admin']), async (req, res, next) => {
  try {
    const { Article, ContentCategory } = require('../models');
    const { status, category_id, page = 1, page_size = 20 } = req.query;
    const where = {};
    if (status) where.status = status;
    if (category_id) where.categoryId = category_id;
    const { count, rows } = await Article.findAndCountAll({
      where, include: [{ model: ContentCategory, attributes: ['id', 'name', 'slug'] }], order: [['updated_at', 'DESC']],
      limit: parseInt(page_size, 10), offset: (parseInt(page, 10) - 1) * parseInt(page_size, 10),
    });
    res.json({ total: count, items: rows });
  } catch (e) { next(e); }
});

// 创建/更新文章
router.post('/articles', role(['editor', 'admin']), async (req, res, next) => {
  try {
    const { Article } = require('../models');
    const data = { ...req.body, authorId: req.user.id };
    if (!data.categoryId) delete data.categoryId;
    if (!data.slug) data.slug = `draft-${Date.now()}`;
    if (!data.status) data.status = 'draft';
    const a = await Article.create(data);
    res.status(201).json(a);
  } catch (e) { next(e); }
});

router.put('/articles/:id', role(['editor', 'admin']), async (req, res, next) => {
  try {
    const { Article, ArticleVersion } = require('../models');
    const a = await Article.findByPk(req.params.id);
    if (!a) return res.status(404).json({ error: '文章不存在' });
    // 保存版本
    await ArticleVersion.create({
      article_id: a.id, title: a.title, body: a.body, excerpt: a.excerpt,
      version: a.version + 1, editor_id: req.user.id, change_summary: '自动快照',
    });
    await a.increment('version');
    await a.update(req.body);
    res.json(a);
  } catch (e) { next(e); }
});

// —— 医学审核中心（reviewer/final_reviewer/admin）——
// 审核状态机转换
router.post('/articles/:id/submit', role(['editor', 'reviewer', 'admin']), async (req, res, next) => {
  try {
    const { Article, AuditLog } = require('../models');
    const a = await Article.findByPk(req.params.id);
    if (!a) return res.status(404).json({ error: '文章不存在' });
    const oldStatus = a.status;
    await a.update({ status: 'pending_review', reviewStatus: 'pending' });
    await AuditLog.create({
      targetType: 'article', targetId: a.id, action: 'submitted',
      fromStatus: oldStatus, toStatus: 'pending_review', operatorId: req.user.id,
      note: req.body?.note || '提交审核',
    });
    res.json(a);
  } catch (e) { next(e); }
});

router.post('/articles/:id/review', role(['reviewer', 'admin']), async (req, res, next) => {
  try {
    const { Article, AuditLog } = require('../models');
    const a = await Article.findByPk(req.params.id);
    if (!a) return res.status(404).json({ error: '文章不存在' });
    const { action } = req.body; // approve / reject / return_edit
    // 服务端强制：未填写来源和版权信息不能审核通过
    if (action === 'approve' && (!a.sourceNote || !a.copyrightInfo)) {
      return res.status(400).json({ error: '必须先填写来源和版权信息才能审核通过' });
    }
    const oldStatus = a.status;
    let newStatus, reviewStatus;
    if (action === 'approve') { newStatus = 'edit_pending'; reviewStatus = 'reviewed'; }
    else if (action === 'reject') { newStatus = 'rejected'; reviewStatus = 'rejected'; }
    else { newStatus = 'draft'; reviewStatus = 'pending'; }

    await a.update({ status: newStatus, reviewStatus });
    await AuditLog.create({
      targetType: 'article', targetId: a.id,
      action: action === 'approve' ? 'approved' : (action === 'reject' ? 'rejected' : 'rolled_back'),
      fromStatus: oldStatus, toStatus: newStatus, operatorId: req.user.id,
      medicalReviewerId: req.user.id, sourceVerified: true, note: req.body?.note,
    });
    res.json(a);
  } catch (e) { next(e); }
});

// 发布确认（publish_confirmed → published）
router.post('/articles/:id/publish', role(['final_reviewer', 'admin']), async (req, res, next) => {
  try {
    const { Article, AuditLog } = require('../models');
    const a = await Article.findByPk(req.params.id);
    if (!a) return res.status(404).json({ error: '文章不存在' });
    // 审核状态机守卫：必须先通过专业审核
    if (a.reviewStatus !== 'reviewed' && a.reviewStatus !== 'final_reviewed') {
      return res.status(400).json({ error: '审核未完成，不能发布' });
    }
    const oldStatus = a.status;
    await a.update({ status: 'published', publishedAt: new Date(), reviewStatus: 'publish_confirmed' });
    await AuditLog.create({
      targetType: 'article', targetId: a.id, action: 'published',
      fromStatus: oldStatus, toStatus: 'published', operatorId: req.user.id, note: '正式发布',
    });
    res.json(a);
  } catch (e) { next(e); }
});

// —— 资源管理（editor/reviewer/admin）——
router.get('/resources', role(['editor', 'reviewer', 'admin']), async (req, res, next) => {
  try {
    const { Resource, Department } = require('../models');
    const { review_status, department_id, page = 1, page_size = 30 } = req.query;
    const where = {};
    if (review_status) where.reviewStatus = review_status;
    if (department_id) where.departmentId = department_id;
    const { count, rows } = await Resource.findAndCountAll({
      where, include: [{ model: Department, attributes: ['id', 'name'] }],
      order: [['updated_at', 'DESC']],
      limit: parseInt(page_size, 10), offset: (parseInt(page, 10) - 1) * parseInt(page_size, 10),
    });
    res.json({ total: count, items: rows });
  } catch (e) { next(e); }
});

router.post('/resources', role(['editor', 'admin']), async (req, res, next) => {
  try {
    const { Resource } = require('../models');
    const r = await Resource.create({ ...req.body, reviewStatus: 'pending_source_verification' });
    res.status(201).json(r);
  } catch (e) { next(e); }
});

router.put('/resources/:id', role(['editor', 'reviewer', 'admin']), async (req, res, next) => {
  try {
    const { Resource } = require('../models');
    const r = await Resource.findByPk(req.params.id);
    if (!r) return res.status(404).json({ error: '资源不存在' });
    await r.update(req.body);
    res.json(r);
  } catch (e) { next(e); }
});

// 审核流转
router.post('/resources/:id/verify-source', role(['reviewer', 'admin']), async (req, res, next) => {
  try {
    const { Resource } = require('../models');
    const r = await Resource.findByPk(req.params.id);
    if (!r) return res.status(404).json({ error: '资源不存在' });
    if (!r.sourceUrl || !r.sourceOrganization) {
      return res.status(400).json({ error: '缺少来源信息，无法核验' });
    }
    await r.update({ verifiedSource: true, reviewStatus: 'source_verified' });
    res.json(r);
  } catch (e) { next(e); }
});

router.post('/resources/:id/review', role(['reviewer', 'admin']), async (req, res, next) => {
  try {
    const { Resource, AuditLog } = require('../models');
    const r = await Resource.findByPk(req.params.id);
    if (!r) return res.status(404).json({ error: '资源不存在' });
    // 强制：未来源核验的不能审核通过
    if (r.reviewStatus !== 'source_verified') {
      return res.status(400).json({ error: '必须先完成来源核验' });
    }
    const { action } = req.body;
    if (action === 'approve') {
      await r.update({ reviewStatus: 'reviewed', status: 'active', medicalReviewerId: req.user.id, reviewedAt: new Date() });
    } else if (action === 'reject') {
      await r.update({ reviewStatus: 'rejected', status: 'inactive' });
    } else {
      await r.update({ reviewStatus: 'pending_source_verification', status: 'pending' });
    }
    await AuditLog.create({
      targetType: 'resource', targetId: r.id,
      action: action === 'approve' ? 'approved' : (action === 'reject' ? 'rejected' : 'rolled_back'),
      fromStatus: 'source_verified', toStatus: action === 'approve' ? 'reviewed' : (action === 'reject' ? 'rejected' : 'pending'),
      operatorId: req.user.id, note: req.body?.note, medicalReviewerId: req.user.id, sourceVerified: r.verifiedSource,
    });
    res.json(r);
  } catch (e) { next(e); }
});

// —— 发布日历 ——
router.get('/schedule', role(['ops', 'admin']), async (req, res, next) => {
  try {
    const { PublishSchedule, Article } = require('../models');
    const { month, platform } = req.query;
    const where = {};
    if (month) {
      const [y, m] = month.split('-').map(Number);
      where.scheduledDate = {
        [Op.gte]: new Date(y, (m - 1), 1),
        [Op.lt]: new Date(y, m, 1),
      };
    }
    if (platform) where.platform = platform;
    const items = await PublishSchedule.findAll({ where, include: [{ model: Article, attributes: ['id', 'title', 'slug'] }], order: [['scheduledDate', 'ASC']] });
    res.json(items);
  } catch (e) { next(e); }
});

router.post('/schedule', role(['ops', 'editor', 'admin']), async (req, res, next) => {
  try {
    const { PublishSchedule } = require('../models');
    const s = await PublishSchedule.create({ ...req.body, status: 'scheduled' });
    res.status(201).json(s);
  } catch (e) { next(e); }
});

// —— 用户反馈 ——
router.get('/feedback', role(['ops', 'admin']), async (req, res, next) => {
  try {
    const { UserFeedback } = require('../models');
    const { status, category } = req.query;
    const where = {};
    if (status) where.status = status;
    if (category) where.category = category;
    const items = await UserFeedback.findAll({ where, order: [['created_at', 'DESC']] });
    res.json(items);
  } catch (e) { next(e); }
});

router.put('/feedback/:id/resolve', role(['ops', 'admin']), async (req, res, next) => {
  try {
    const { UserFeedback } = require('../models');
    const f = await UserFeedback.findByPk(req.params.id);
    if (!f) return res.status(404).json({ error: '反馈不存在' });
    await f.update({ status: req.body.status || 'resolved', handlerId: req.user.id, handlerNote: req.body.note, resolvedAt: new Date() });
    res.json(f);
  } catch (e) { next(e); }
});

// —— 品牌资产 ——
router.get('/brand-assets', role(['ops', 'admin']), async (req, res, next) => {
  try {
    const { BrandAsset } = require('../models');
    const items = await BrandAsset.findAll({ order: [['type', 'ASC']] });
    res.json(items);
  } catch (e) { next(e); }
});

// —— 项目管理 ——
router.get('/projects', role(['admin', 'ops', 'editor']), async (req, res, next) => {
  try {
    const { ProjectTask } = require('../models');
    const items = await ProjectTask.findAll({ order: [['phase', 'ASC'], ['priority', 'DESC'], ['createdAt', 'ASC']] });
    res.json(items);
  } catch (e) { next(e); }
});

// —— 审计日志（只读）——
router.get('/audit', role(['admin']), async (req, res, next) => {
  try {
    const { AuditLog } = require('../models');
    const { target_type, target_id, limit = 100 } = req.query;
    const where = {};
    if (target_type) where.targetType = target_type;
    if (target_id) where.targetId = target_id;
    const logs = await AuditLog.findAll({ where, order: [['createdAt', 'DESC']], limit: parseInt(limit, 10) });
    res.json(logs);
  } catch (e) { next(e); }
});

// —— 运维工具：种子数据 + 批量审核 ——

// 幂等种子：重复调用不会创建重复数据
router.post('/seed', role(['admin']), async (req, res, next) => {
  try {
    const runSeeders = require('../seeders/run');
    await runSeeders();
    res.json({ ok: true, message: '种子数据初始化完成（幂等）' });
  } catch (e) { next(e); }
});

// 批量标记所有待审核资源为已审核（Render 首次部署后用）
router.post('/resources/bulk-approve', role(['admin']), async (req, res, next) => {
  try {
    const { Resource } = require('../models');
    const { Op } = require('sequelize');
    const [affected] = await Resource.update(
      { reviewStatus: 'reviewed', verifiedSource: true },
      { where: { reviewStatus: { [Op.ne]: 'rejected' } } },
    );
    res.json({ ok: true, affected, message: `已将 ${affected} 条资源批量置为已审核` });
  } catch (e) { next(e); }
});

// —— 社区帖子审核（reviewer/ops/admin）——
router.get('/community', role(['reviewer', 'ops', 'admin']), async (req, res, next) => {
  try {
    const { CommunityPost, User } = require('../models');
    const { status, page = 1, page_size = 20 } = req.query;
    const where = status ? { status } : {};
    const { count, rows } = await CommunityPost.findAndCountAll({
      where,
      include: [{ model: User, attributes: ['id', 'nickname', 'username', 'role'], required: false }],
      order: [['created_at', 'DESC']],
      limit: parseInt(page_size, 10),
      offset: (parseInt(page, 10) - 1) * parseInt(page_size, 10),
    });
    res.json({ total: count, items: rows });
  } catch (e) { next(e); }
});

router.post('/community/:id/publish', role(['reviewer', 'ops', 'admin']), async (req, res, next) => {
  try {
    const { CommunityPost } = require('../models');
    const p = await CommunityPost.findByPk(req.params.id);
    if (!p) return res.status(404).json({ error: '帖子不存在' });
    await p.update({ status: 'published', publishedAt: new Date() });
    res.json({ ok: true, post: p });
  } catch (e) { next(e); }
});

router.post('/community/bulk-publish', role(['reviewer', 'ops', 'admin']), async (req, res, next) => {
  try {
    const { CommunityPost } = require('../models');
    const ids = req.body?.ids || [];
    const { Op } = require('sequelize');
    const [affected] = await CommunityPost.update(
      { status: 'published', publishedAt: new Date() },
      { where: { id: { [Op.in]: ids }, status: 'pending_review' } },
    );
    res.json({ ok: true, affected });
  } catch (e) { next(e); }
});

router.post('/community/:id/reject', role(['reviewer', 'ops', 'admin']), async (req, res, next) => {
  try {
    const { CommunityPost } = require('../models');
    const p = await CommunityPost.findByPk(req.params.id);
    if (!p) return res.status(404).json({ error: '帖子不存在' });
    await p.update({ status: 'rejected', reviewNote: req.body?.note || null });
    res.json({ ok: true });
  } catch (e) { next(e); }
});

module.exports = router;
