'use strict';

const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const PhraseLibraryEntry = sequelize.define('PhraseLibraryEntry', {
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
    systemTag: {
      type: DataTypes.ENUM(
        '通用', '呼吸', '循环', '消化', '泌尿',
        '神经', '内分泌', '血液', '感染', '产科',
        '儿科', '外科',
      ),
      field: 'system_tag',
    },
    title: {
      type: DataTypes.STRING(255),
    },
    content: {
      type: DataTypes.TEXT,
    },
    sortOrder: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      field: 'sort_order',
    },
  }, {
    tableName: 'phrase_library_entries',
  });

  PhraseLibraryEntry.associate = (models) => {
    PhraseLibraryEntry.belongsTo(models.Resource, { foreignKey: 'resourceId' });
  };

  return PhraseLibraryEntry;
};
