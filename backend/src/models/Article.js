'use strict';

const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Article = sequelize.define('Article', {
    id: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
    },
    title: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    slug: {
      type: DataTypes.STRING(255),
      allowNull: false,
      unique: true,
    },
    excerpt: {
      type: DataTypes.TEXT,
    },
    body: {
      type: DataTypes.TEXT,
    },
    categoryId: {
      type: DataTypes.UUID,
      field: 'category_id',
      references: { model: 'content_categories', key: 'id' },
    },
    authorId: {
      type: DataTypes.UUID,
      field: 'author_id',
      references: { model: 'users', key: 'id' },
    },
    status: {
      type: DataTypes.ENUM(
        'draft', 'pending_review', 'reviewing', 'edit_pending',
        'published', 'deprecated', 'rejected',
      ),
      allowNull: false,
      defaultValue: 'draft',
    },
    reviewStatus: {
      type: DataTypes.ENUM(
        'pending', 'source_verified', 'reviewed',
        'final_reviewed', 'publish_confirmed', 'rejected',
      ),
      allowNull: false,
      defaultValue: 'pending',
      field: 'review_status',
    },
    publishedAt: {
      type: DataTypes.DATE,
      field: 'published_at',
    },
    version: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1,
    },
    sourceNote: {
      type: DataTypes.TEXT,
      field: 'source_note',
    },
    copyrightInfo: {
      type: DataTypes.TEXT,
      field: 'copyright_info',
    },
    keywords: {
      type: DataTypes.ARRAY(DataTypes.STRING),
    },
    isFeatured: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
      field: 'is_featured',
    },
    sortOrder: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      field: 'sort_order',
    },
  }, {
    tableName: 'articles',
    indexes: [
      { fields: ['slug'], unique: true },
      { fields: ['status'] },
      { fields: ['category_id'] },
      { fields: ['author_id'] },
    ],
  });

  Article.associate = (models) => {
    Article.belongsTo(models.ContentCategory, { foreignKey: 'categoryId' });
    Article.belongsTo(models.User, { foreignKey: 'authorId' });
    Article.hasMany(models.ArticleVersion, { foreignKey: 'articleId', onDelete: 'CASCADE' });
    Article.hasMany(models.PublishRecord, { foreignKey: 'articleId', onDelete: 'CASCADE' });
    Article.hasMany(models.PublishSchedule, { foreignKey: 'articleId' });
    Article.hasMany(models.AuditLog, { foreignKey: 'targetId', constraints: false, scope: { targetType: 'article' } });
  };

  return Article;
};
