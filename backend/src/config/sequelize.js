const { Sequelize } = require('sequelize');
const env = process.env.NODE_ENV || 'development';

let sequelize;

// Render / 云平台提供 DATABASE_URL（完整 URI，如 postgres://user:pass@host:port/dbname）
// Railway Postgres 强制 SSL，生产环境有 DATABASE_URL 时默认启 SSL
if (process.env.DATABASE_URL) {
  const useSSL = process.env.DB_SSL === 'true'
    || process.env.DATABASE_URL.includes('sslmode=require')
    || process.env.NODE_ENV === 'production';  // 生产环境默认启 SSL
  sequelize = new Sequelize(process.env.DATABASE_URL, {
    dialect: 'postgres',
    logging: env !== 'production',
    ssl: useSSL ? { require: true, rejectUnauthorized: false } : false,
    define: { underscored: true, timestamps: true, paranoid: true },
    pool: { max: 20, min: 5, acquire: 60000, idle: 10000 },
  });
} else {
  const config = require('./config')[env];
  sequelize = new Sequelize(config.database, config.username, config.password, {
    host: config.host,
    port: config.port,
    dialect: config.dialect,
    logging: config.logging,
    ssl: config.ssl || false,
    define: { underscored: true, timestamps: true, paranoid: true },
    pool: { max: 20, min: 5, acquire: 60000, idle: 10000 },
  });
}

module.exports = sequelize;
