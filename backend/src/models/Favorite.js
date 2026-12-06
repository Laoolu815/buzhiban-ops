'use strict';

const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Favorite = sequelize.define('Favorite', {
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
  }, {
    tableName: 'favorites',
    indexes: [
      { unique: true, fields: ['user_id', 'target_type', 'target_id'] },
    ],
  });

  Favorite.associate = (models) => {
    Favorite.belongsTo(models.User, { foreignKey: 'userId' });
  };

  return Favorite;
};
