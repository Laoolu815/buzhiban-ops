'use strict';

const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const PublishSchedule = sequelize.define('PublishSchedule', {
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
    scheduledDate: {
      type: DataTypes.DATE,
      allowNull: false,
      field: 'scheduled_date',
    },
    status: {
      type: DataTypes.ENUM('scheduled', 'published', 'cancelled'),
      allowNull: false,
      defaultValue: 'scheduled',
    },
    notes: {
      type: DataTypes.TEXT,
    },
  }, {
    tableName: 'publish_schedules',
  });

  PublishSchedule.associate = (models) => {
    PublishSchedule.belongsTo(models.Article, { foreignKey: 'articleId' });
  };

  return PublishSchedule;
};
