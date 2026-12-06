const express = require('express');
const router = express.Router();
const { Op } = require('sequelize');

// GET /api/resources?type=template&department=急诊&keyword=休克
router.get('/', async (req, res, next) => {
  try {
    const { Resource } = require('../models');
    const { type, department_id, keyword, page = 1, page_size = 30 } = req.query;
    const where = { status: 'active', review_status: 'reviewed' };
    if (type) where.type = type;
    if (department_id) where.department_id = department_id;
    if (keyword) {
      where[Op.or] = [
        { title: { [Op.iLike]: `%${keyword}%` } },
        { keywords: { [Op.iLike]: `%${keyword}%` } },
        { subtitle: { [Op.iLike]: `%${keyword}%` } },
      ];
    }
    const { count, rows } = await Resource.findAndCountAll({
      where,
      order: [['is_featured', 'DESC'], ['sort_order', 'ASC'], ['title', 'ASC']],
      limit: parseInt(page_size, 10),
      offset: (parseInt(page, 10) - 1) * parseInt(page_size, 10),
      attributes: ['id', 'type', 'title', 'subtitle', 'department_id', 'source_url', 'source_organization',
        'version', 'applicable_scope', 'keywords', 'is_featured', 'sort_order'],
    });
    res.json({ total: count, page: parseInt(page, 10), page_size: parseInt(page_size, 10), items: rows });
  } catch (e) { next(e); }
});

// 资源类型枚举（必须放在 /:id 之前）
router.get('/meta/types', (req, res) => {
  res.json([
    { value: 'template', label: '病程记录模板' },
    { value: 'quick_reference', label: '值班速查卡' },
    { value: 'phrase_library', label: '书写句库' },
    { value: 'checklist', label: '工作清单' },
    { value: 'rating_scale', label: '评分量表' },
    { value: 'flowchart', label: '处理流程' },
  ]);
});

// GET /api/resources/:id
router.get('/:id', async (req, res, next) => {
  try {
    const { Resource } = require('../models');
    const r = await Resource.findOne({
      where: { id: req.params.id, status: 'active', review_status: 'reviewed' },
      include: ['PhraseLibraryEntries'],
    });
    if (!r) return res.status(404).json({ error: '资源不存在' });
    res.json(r);
  } catch (e) { next(e); }
});

module.exports = router;
