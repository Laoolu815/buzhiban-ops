'use strict';

const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const AuditLog = sequelize.define('AuditLog', {
    id: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
    },
    targetType: {
      type: DataTypes.STRING(32),
      allowNull: false,
      field: 'target_type',
      comment: 'article / resource',
    },
    targetId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'target_id',
    },
    action: {
      type: DataTypes.ENUM(
        'created', 'submitted', 'verified', 'reviewed',
        'final_reviewed', 'approved', 'rejected',
        'published', 'deprecated', 'rolled_back',
      ),
      allowNull: false,
    },
    fromStatus: {
      type: DataTypes.STRING(64),
      field: 'from_status',
    },
    toStatus: {
      type: DataTypes.STRING(64),
      field: 'to_status',
    },
    operatorId: {
      type: DataTypes.UUID,
      field: 'operator_id',
      references: { model: 'users', key: 'id' },
    },
    note: {
      type: DataTypes.TEXT,
    },
    medicalReviewerId: {
      type: DataTypes.UUID,
      field: 'medical_reviewer_id',
      references: { model: 'users', key: 'id' },
    },
    sourceVerified: {
      type: DataTypes.BOOLEAN,
      field: 'source_verified',
    },
  }, {
    tableName: 'audit_logs',
    indexes: [
      { fields: ['target_type', 'target_id'] },
      { fields: ['operator_id'] },
    ],
  });

  AuditLog.associate = (models) => {
    AuditLog.belongsTo(models.User, { foreignKey: 'operatorId', as: 'operator' });
    AuditLog.belongsTo(models.User, { foreignKey: 'medicalReviewerId', as: 'medicalReviewer' });
  };

  return AuditLog;
};
