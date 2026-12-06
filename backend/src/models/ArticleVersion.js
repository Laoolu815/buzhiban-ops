'use strict';

const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const ArticleVersion = sequelize.define('ArticleVersion', {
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
    title: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    body: {
      type: DataTypes.TEXT,
    },
    excerpt: {
      type: DataTypes.TEXT,
    },
    version: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    editorId: {
      type: DataTypes.UUID,
      field: 'editor_id',
      references: { model: 'users', key: 'id' },
    },
    changeSummary: {
      type: DataTypes.TEXT,
      field: 'change_summary',
    },
  }, {
    tableName: 'article_versions',
  });

  ArticleVersion.associate = (models) => {
    ArticleVersion.belongsTo(models.Article, { foreignKey: 'articleId' });
    ArticleVersion.belongsTo(models.User, { foreignKey: 'editorId' });
  };

  return ArticleVersion;
};
