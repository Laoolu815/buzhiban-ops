'use strict';

const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const CommunityPost = sequelize.define('CommunityPost', {
    id: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'user_id',
      references: { model: 'users', key: 'id' },
    },
    title: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    body: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    category: {
      type: DataTypes.STRING(64),
    },
    status: {
      type: DataTypes.ENUM('pending_review', 'published', 'rejected'),
      allowNull: false,
      defaultValue: 'pending_review',
    },
    reviewNote: {
      type: DataTypes.TEXT,
      field: 'review_note',
    },
    parentId: {
      type: DataTypes.UUID,
      field: 'parent_id',
      references: { model: 'community_posts', key: 'id' },
    },
    publishedAt: {
      type: DataTypes.DATE,
      field: 'published_at',
    },
  }, {
    tableName: 'community_posts',
  });

  CommunityPost.associate = (models) => {
    CommunityPost.belongsTo(models.User, { foreignKey: 'userId' });
    CommunityPost.hasMany(CommunityPost, { foreignKey: 'parentId', as: 'replies' });
    CommunityPost.belongsTo(CommunityPost, { foreignKey: 'parentId', as: 'parent' });
  };

  return CommunityPost;
};
