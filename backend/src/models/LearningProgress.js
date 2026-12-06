'use strict';
const { DataTypes } = require('sequelize');
module.exports = (sequelize) => {
  const LearningProgress = sequelize.define('LearningProgress', {
    id: { type: DataTypes.UUID, primaryKey: true, defaultValue: DataTypes.UUIDV4 },
    userId: { type: DataTypes.UUID, field: 'user_id', allowNull: false },
    topicId: { type: DataTypes.UUID, field: 'topic_id' },
    chapterId: { type: DataTypes.UUID, field: 'chapter_id' },
    completed_at: { type: DataTypes.DATE },
  }, { tableName: 'learning_progresses' });
  LearningProgress.associate = (m) => {
    LearningProgress.belongsTo(m.User, { foreignKey: 'userId' });
    LearningProgress.belongsTo(m.LearningTopic, { foreignKey: 'topicId' });
    LearningProgress.belongsTo(m.LearningChapter, { foreignKey: 'chapterId' });
  };
  return LearningProgress;
};
