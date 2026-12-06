'use strict';

const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const UserFeedback = sequelize.define('UserFeedback', {
    id: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
    },
    userId: {
      type: DataTypes.UUID,
      field: 'user_id',
      references: { model: 'users', key: 'id' },
    },
    category: {
      type: DataTypes.ENUM(
        'resource_error', 'article_feedback', 'feature_request',
        'submission', 'general',
      ),
      allowNull: false,
    },
    title: {
      type: DataTypes.STRING(255),
    },
    content: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    contact: {
      type: DataTypes.STRING(255),
    },
    status: {
      type: DataTypes.ENUM('open', 'in_progress', 'resolved', 'closed'),
      allowNull: false,
      defaultValue: 'open',
    },
    handlerId: {
      type: DataTypes.UUID,
      field: 'handler_id',
      references: { model: 'users', key: 'id' },
    },
    handlerNote: {
      type: DataTypes.TEXT,
      field: 'handler_note',
    },
    resolvedAt: {
      type: DataTypes.DATE,
      field: 'resolved_at',
    },
    linkedArticleId: {
      type: DataTypes.UUID,
      field: 'linked_article_id',
      references: { model: 'articles', key: 'id' },
    },
    linkedResourceId: {
      type: DataTypes.UUID,
      field: 'linked_resource_id',
      references: { model: 'resources', key: 'id' },
    },
  }, {
    tableName: 'user_feedbacks',
  });

  UserFeedback.associate = (models) => {
    UserFeedback.belongsTo(models.User, { foreignKey: 'userId', as: 'user' });
    UserFeedback.belongsTo(models.User, { foreignKey: 'handlerId', as: 'handler' });
    UserFeedback.belongsTo(models.Article, { foreignKey: 'linkedArticleId' });
    UserFeedback.belongsTo(models.Resource, { foreignKey: 'linkedResourceId' });
  };

  return UserFeedback;
};
