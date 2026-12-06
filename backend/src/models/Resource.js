'use strict';

const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Resource = sequelize.define('Resource', {
    id: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
    },
    type: {
      type: DataTypes.ENUM(
        'template', 'quick_reference', 'phrase_library',
        'checklist', 'rating_scale', 'flowchart',
      ),
      allowNull: false,
    },
    title: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    subtitle: {
      type: DataTypes.STRING(255),
    },
    content: {
      type: DataTypes.TEXT,
    },
    departmentId: {
      type: DataTypes.UUID,
      field: 'department_id',
      references: { model: 'departments', key: 'id' },
    },
    categoryId: {
      type: DataTypes.UUID,
      field: 'category_id',
      references: { model: 'content_categories', key: 'id' },
    },
    sourceUrl: {
      type: DataTypes.STRING(512),
      field: 'source_url',
    },
    sourceOrganization: {
      type: DataTypes.STRING(255),
      field: 'source_organization',
    },
    sourcePublicationDate: {
      type: DataTypes.DATEONLY,
      field: 'source_publication_date',
    },
    version: {
      type: DataTypes.STRING(32),
      defaultValue: '1.0',
    },
    applicableScope: {
      type: DataTypes.STRING(255),
      field: 'applicable_scope',
    },
    reviewStatus: {
      type: DataTypes.ENUM(
        'pending_source_verification', 'source_verified',
        'pending_review', 'reviewed', 'rejected',
      ),
      allowNull: false,
      defaultValue: 'pending_source_verification',
      field: 'review_status',
    },
    medicalReviewerId: {
      type: DataTypes.UUID,
      field: 'medical_reviewer_id',
      references: { model: 'users', key: 'id' },
    },
    reviewedAt: {
      type: DataTypes.DATE,
      field: 'reviewed_at',
    },
    verifiedSource: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      field: 'verified_source',
    },
    copyrightNote: {
      type: DataTypes.TEXT,
      field: 'copyright_note',
    },
    keywords: {
      type: DataTypes.ARRAY(DataTypes.STRING),
    },
    isFeatured: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
      field: 'is_featured',
    },
    sortOrder: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      field: 'sort_order',
    },
    status: {
      type: DataTypes.ENUM('active', 'archived', 'draft'),
      allowNull: false,
      defaultValue: 'active',
    },
  }, {
    tableName: 'resources',
    indexes: [
      { fields: ['type'] },
      { fields: ['department_id'] },
      { fields: ['review_status'] },
      { fields: ['is_featured'] },
    ],
  });

  Resource.associate = (models) => {
    Resource.belongsTo(models.Department, { foreignKey: 'departmentId' });
    Resource.belongsTo(models.ContentCategory, { foreignKey: 'categoryId' });
    Resource.belongsTo(models.User, { foreignKey: 'medicalReviewerId' });
    Resource.hasMany(models.PhraseLibraryEntry, { foreignKey: 'resourceId', onDelete: 'CASCADE' });
    Resource.hasMany(models.ResourceError, { foreignKey: 'resourceId', onDelete: 'CASCADE' });
  };

  return Resource;
};
