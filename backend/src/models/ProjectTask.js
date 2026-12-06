'use strict';

const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const ProjectTask = sequelize.define('ProjectTask', {
    id: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
    },
    title: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
    },
    phase: {
      type: DataTypes.ENUM('p0', 'p1', 'p2'),
      allowNull: false,
      defaultValue: 'p1',
    },
    priority: {
      type: DataTypes.ENUM('high', 'medium', 'low'),
      allowNull: false,
      defaultValue: 'medium',
    },
    status: {
      type: DataTypes.ENUM('todo', 'in_progress', 'blocked', 'done'),
      allowNull: false,
      defaultValue: 'todo',
    },
    assigneeId: {
      type: DataTypes.UUID,
      field: 'assignee_id',
      references: { model: 'users', key: 'id' },
    },
    startDate: {
      type: DataTypes.DATEONLY,
      field: 'start_date',
    },
    dueDate: {
      type: DataTypes.DATEONLY,
      field: 'due_date',
    },
    githubIssueUrl: {
      type: DataTypes.STRING(512),
      field: 'github_issue_url',
    },
    githubPrUrl: {
      type: DataTypes.STRING(512),
      field: 'github_pr_url',
    },
    acceptanceCriteria: {
      type: DataTypes.TEXT,
      field: 'acceptance_criteria',
    },
    riskNote: {
      type: DataTypes.TEXT,
      field: 'risk_note',
    },
    parentId: {
      type: DataTypes.UUID,
      field: 'parent_id',
      references: { model: 'project_tasks', key: 'id' },
    },
  }, {
    tableName: 'project_tasks',
  });

  ProjectTask.associate = (models) => {
    ProjectTask.belongsTo(models.User, { foreignKey: 'assigneeId' });
    ProjectTask.hasMany(ProjectTask, { foreignKey: 'parentId', as: 'subtasks' });
    ProjectTask.belongsTo(ProjectTask, { foreignKey: 'parentId', as: 'parent' });
  };

  return ProjectTask;
};
