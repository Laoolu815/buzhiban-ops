'use strict';

const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const BrowseRecord = sequelize.define('BrowseRecord', {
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
    targetType: {
      type: DataTypes.ENUM('article', 'resource', 'topic'),
      allowNull: false,
      field: 'target_type',
    },
    targetId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'target_id',
    },
    viewedAt: {
      type: DataTypes.DATE,
      allowNull: false,
      field: 'viewed_at',
      defaultValue: DataTypes.NOW,
    },
  }, {
    tableName: 'browse_records',
    indexes: [
      { fields: ['user_id', 'viewed_at'] },
      { fields: ['target_type', 'target_id'] },
    ],
  });

  BrowseRecord.associate = (models) => {
    BrowseRecord.belongsTo(models.User, { foreignKey: 'userId' });
  };

  return BrowseRecord;
};
