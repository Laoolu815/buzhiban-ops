'use strict';

const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const User = sequelize.define('User', {
    id: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
    },
    username: {
      type: DataTypes.STRING(64),
      allowNull: false,
      unique: true,
      validate: { len: [2, 64] },
    },
    email: {
      type: DataTypes.STRING(128),
      allowNull: false,
      unique: true,
      validate: { isEmail: true },
    },
    passwordHash: {
      type: DataTypes.STRING(255),
      allowNull: false,
      field: 'password_hash',
    },
    realName: {
      type: DataTypes.STRING(64),
      field: 'real_name',
    },
    phone: {
      type: DataTypes.STRING(32),
    },
    avatarUrl: {
      type: DataTypes.STRING(512),
      field: 'avatar_url',
    },
    bio: {
      type: DataTypes.TEXT,
    },
    role: {
      type: DataTypes.ENUM('user', 'editor', 'reviewer', 'final_reviewer', 'ops', 'admin'),
      allowNull: false,
      defaultValue: 'user',
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
      field: 'is_active',
    },
    lastLoginAt: {
      type: DataTypes.DATE,
      field: 'last_login_at',
    },
  }, {
    tableName: 'users',
  });

  User.associate = (models) => {
    User.hasMany(models.RefreshToken, { foreignKey: 'userId', onDelete: 'CASCADE' });
    User.hasMany(models.Article, { foreignKey: 'authorId' });
    User.hasMany(models.ArticleVersion, { foreignKey: 'editorId' });
    User.hasMany(models.AuditLog, { foreignKey: 'operatorId' });
    User.hasMany(models.AuditLog, { foreignKey: 'medicalReviewerId' });
    User.hasMany(models.Resource, { foreignKey: 'medicalReviewerId' });
    User.hasMany(models.ResourceError, { foreignKey: 'reporterId' });
    User.hasMany(models.ResourceError, { foreignKey: 'handlerId' });
    User.hasMany(models.LearningProgress, { foreignKey: 'userId' });
    User.hasMany(models.Favorite, { foreignKey: 'userId' });
    User.hasMany(models.BrowseRecord, { foreignKey: 'userId' });
    User.hasMany(models.BrandAsset, { foreignKey: 'uploaderId' });
    User.hasMany(models.UserFeedback, { foreignKey: 'userId' });
    User.hasMany(models.UserFeedback, { foreignKey: 'handlerId' });
    User.hasMany(models.CommunityPost, { foreignKey: 'userId' });
    User.hasMany(models.ProjectTask, { foreignKey: 'assigneeId' });
  };

  return User;
};
