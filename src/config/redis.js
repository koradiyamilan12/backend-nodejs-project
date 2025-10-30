const { createClient } = require('redis');
const logger = require('../config/logger');

const client = createClient({
  username: 'default',
  password: process.env.REDIS_PASSWORD,
  socket: {
    host: process.env.REDIS_HOST,
    port: process.env.REDIS_PORT,
    connectTimeout: 2000, // 2s
    reconnectStrategy: retries => Math.min(retries * 100, 3000), // 3s 
  },
});

client.on('error', (err) => {
  logger.error('Redis Client Error %o', err);
});

client.on('connect', () => {
  logger.info('Connected to Redis');
});

client.on('reconnecting', () => {
  logger.warn('Reconnecting to Redis...');
});

module.exports = client;