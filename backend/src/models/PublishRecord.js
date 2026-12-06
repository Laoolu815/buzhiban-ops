'use strict';

const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const PublishRecord = sequelize.define('PublishRecord', {
    id: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
    },
    articleId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'article_id',
      references: { model: 'articles', key: 'id' },
    },
    platform: {
      type: DataTypes.ENUM('wechat', 'xiaohongshu'),
      allowNull: false,
    },
    platformArticleId: {
      type: DataTypes.STRING(255),
      field: 'platform_article_id',
    },
    url: {
      type: DataTypes.STRING(512),
    },
    publishedAt: {
      type: DataTypes.DATE,
      field: 'published_at',
    },
    viewsCount: {
      type: DataTypes.INTEGER,
      field: 'views_count',
    },
    likesCount: {
      type: DataTypes.INTEGER,
      field: 'likes_count',
    },
    sharesCount: {
      type: DataTypes.INTEGER,
      field: 'shares_count',
    },
    commentsCount: {
      type: DataTypes.INTEGER,
      field: 'comments_count',
    },
    notes: {
      type: DataTypes.TEXT,
    },
  }, {
    tableName: 'publish_records',
  });

  PublishRecord.associate = (models) => {
    PublishRecord.belongsTo(models.Article, { foreignKey: 'articleId' });
  };

  return PublishRecord;
};
