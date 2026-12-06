const { Sequelize } = require('sequelize');
const env = process.env.NODE_ENV || 'development';
const config = require('./config')[env];

const sequelize = new Sequelize(config.database, config.username, config.password, {
  host: config.host,
  port: config.port,
  dialect: config.dialect,
  logging: config.logging,
  ssl: config.ssl || false,
  define: {
    underscored: true,
    timestamps: true,
    paranoid: true,
  },
  pool: { max: 20, min: 5, acquire: 60000, idle: 10000 },
});

module.exports = sequelize;
