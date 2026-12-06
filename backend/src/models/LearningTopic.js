'use strict';
const { DataTypes } = require('sequelize');
module.exports = (sequelize) => {
  const LearningTopic = sequelize.define('LearningTopic', {
    id: { type: DataTypes.UUID, primaryKey: true, defaultValue: DataTypes.UUIDV4 },
    slug: { type: DataTypes.STRING(128), unique: true, allowNull: false },
    title: { type: DataTypes.STRING(255), allowNull: false },
    category: { type: DataTypes.STRING(64) },
    description: { type: DataTypes.TEXT },
    learning_path: { type: DataTypes.ENUM('systems', 'specialties', 'guidelines', 'research', 'intern', 'rotation', 'residency', 'fellowship') },
    order: { type: DataTypes.INTEGER, defaultValue: 0 },
    parent_id: { type: DataTypes.UUID, field: 'parent_id' },
  }, { tableName: 'learning_topics' });
  LearningTopic.associate = (m) => {
    LearningTopic.belongsTo(LearningTopic, { foreignKey: 'parent_id', as: 'parent' });
    LearningTopic.hasMany(LearningTopic, { foreignKey: 'parent_id', as: 'children' });
    LearningTopic.hasMany(m.LearningChapter, { foreignKey: 'topicId' });
  };
  return LearningTopic;
};
