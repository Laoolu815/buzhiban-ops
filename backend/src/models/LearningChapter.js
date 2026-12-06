'use strict';
const { DataTypes } = require('sequelize');
module.exports = (sequelize) => {
  const LearningChapter = sequelize.define('LearningChapter', {
    id: { type: DataTypes.UUID, primaryKey: true, defaultValue: DataTypes.UUIDV4 },
    topicId: { type: DataTypes.UUID, field: 'topic_id', allowNull: false },
    title: { type: DataTypes.STRING(255), allowNull: false },
    content: { type: DataTypes.TEXT },
    order: { type: DataTypes.INTEGER, defaultValue: 0 },
    duration_minutes: { type: DataTypes.INTEGER },
  }, { tableName: 'learning_chapters' });
  LearningChapter.associate = (m) => {
    LearningChapter.belongsTo(m.LearningTopic, { foreignKey: 'topicId' });
  };
  return LearningChapter;
};
