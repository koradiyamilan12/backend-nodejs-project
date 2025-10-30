const { Sequelize } = require('sequelize');
require('dotenv').config();
const logger = require('./logger')

const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASS,
  {
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    dialect: 'postgres',
    logging: console.log,
  }
);

sequelize.sync({ alter: true })
  .then(() => {
    logger.info('Database Connected');
  })
  .catch(err => {
    logger.error('Failed to connect database: %o', err);
  });

module.exports = sequelize;
