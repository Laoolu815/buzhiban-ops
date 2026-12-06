'use strict';

const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const OpsMetric = sequelize.define('OpsMetric', {
    id: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
    },
    date: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },
    platform: {
      type: DataTypes.ENUM('wechat', 'xiaohongshu'),
      allowNull: false,
    },
    metricType: {
      type: DataTypes.ENUM(
        'reads', 'likes', 'shares', 'comments',
        'followers_gained', 'followers_lost',
        'exposure', 'impressions',
      ),
      allowNull: false,
      field: 'metric_type',
    },
    value: {
      type: DataTypes.FLOAT,
    },
    notes: {
      type: DataTypes.TEXT,
    },
    isNull: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
      field: 'is_null',
    },
  }, {
    tableName: 'ops_metrics',
    indexes: [
      { fields: ['date'] },
      { fields: ['platform', 'metric_type'] },
    ],
  });

  return OpsMetric;
};
