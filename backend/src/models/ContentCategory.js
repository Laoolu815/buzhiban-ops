'use strict';

const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const ContentCategory = sequelize.define('ContentCategory', {
    id: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
    },
    slug: {
      type: DataTypes.STRING(64),
      allowNull: false,
      unique: true,
      validate: { len: [1, 64] },
    },
    name: {
      type: DataTypes.STRING(64),
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
    },
    parentId: {
      type: DataTypes.UUID,
      field: 'parent_id',
      references: { model: 'content_categories', key: 'id' },
    },
    sortOrder: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      field: 'sort_order',
    },
  }, {
    tableName: 'content_categories',
  });

  ContentCategory.associate = (models) => {
    ContentCategory.hasMany(ContentCategory, { foreignKey: 'parentId', as: 'children' });
    ContentCategory.belongsTo(ContentCategory, { foreignKey: 'parentId', as: 'parent' });
    ContentCategory.hasMany(models.Article, { foreignKey: 'categoryId' });
    ContentCategory.hasMany(models.Resource, { foreignKey: 'categoryId' });
  };

  return ContentCategory;
};
