'use strict';

const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const ResourceError = sequelize.define('ResourceError', {
    id: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
    },
    resourceId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'resource_id',
      references: { model: 'resources', key: 'id' },
    },
    reporterId: {
      type: DataTypes.UUID,
      field: 'reporter_id',
      references: { model: 'users', key: 'id' },
    },
    reporterName: {
      type: DataTypes.STRING(64),
      field: 'reporter_name',
    },
    errorDescription: {
      type: DataTypes.TEXT,
      allowNull: false,
      field: 'error_description',
    },
    status: {
      type: DataTypes.ENUM('pending', 'fixed', 'rejected'),
      allowNull: false,
      defaultValue: 'pending',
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
  }, {
    tableName: 'resource_errors',
  });

  ResourceError.associate = (models) => {
    ResourceError.belongsTo(models.Resource, { foreignKey: 'resourceId' });
    ResourceError.belongsTo(models.User, { foreignKey: 'reporterId', as: 'reporter' });
    ResourceError.belongsTo(models.User, { foreignKey: 'handlerId', as: 'handler' });
  };

  return ResourceError;
};
