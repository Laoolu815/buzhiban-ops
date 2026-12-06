'use strict';

const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const BrandAsset = sequelize.define('BrandAsset', {
    id: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
    },
    type: {
      type: DataTypes.ENUM('logo', 'ip', 'visual', 'template', 'poster', 'image'),
      allowNull: false,
    },
    name: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
    },
    fileUrl: {
      type: DataTypes.STRING(512),
      allowNull: false,
      field: 'file_url',
    },
    sourceUrl: {
      type: DataTypes.STRING(512),
      field: 'source_url',
    },
    copyright: {
      type: DataTypes.STRING(255),
    },
    version: {
      type: DataTypes.STRING(32),
    },
    uploaderId: {
      type: DataTypes.UUID,
      field: 'uploader_id',
      references: { model: 'users', key: 'id' },
    },
  }, {
    tableName: 'brand_assets',
  });

  BrandAsset.associate = (models) => {
    BrandAsset.belongsTo(models.User, { foreignKey: 'uploaderId' });
  };

  return BrandAsset;
};
