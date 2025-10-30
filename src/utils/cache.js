const client = require('../config/redis');
const logger = require('../config/logger');

// 1 hour
const KEY_EXPIRES = 60 * 60;

// Get cached value
const getCache = async (key) => {
  try {
    const value = await client.get(key);
    return value ? JSON.parse(value) : null;
  } catch (error) {
    logger.error('Error getting cache for key %s: %o', key, error);
    return null;
  }
};

// Set cache and optionally track keys by namespace
const setCache = async (key, value, ttl = KEY_EXPIRES) => {
  try {
    await client.set(key, JSON.stringify(value), { EX: ttl });

    // Track user-related cache keys in a Redis set
    if (key.startsWith('users:')) {
      await client.sAdd('cache:users:keys', key); 
    }
  } catch (error) {
    logger.error('Error setting cache for key %s: %o', key, error);
  }
};

// Invalidate all user-related caches (search, pagination, etc.)
const invalidateUserCaches = async () => {
  try {
    const keys = await client.sMembers('cache:users:keys');
    if (keys.length > 0) {
      await client.del(keys);
      logger.info(`Invalidated ${keys.length} user-related cache keys`);
    }
    await client.del('cache:users:keys'); // clear tracking set
  } catch (error) {
    logger.error('Error invalidating user caches: %o', error);
  }
};

// Invalidate specific cache key
const invalidateCacheKey = async (key) => {
  try {
    await client.del(key);
    logger.info(`Cache key invalidated: ${key}`);
  } catch (error) {
    logger.error('Error invalidating cache key %s: %o', key, error);
  }
};

module.exports = {
  getCache,
  setCache,
  invalidateUserCaches,
  invalidateCacheKey,
};
