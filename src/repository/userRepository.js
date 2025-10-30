const { Op } = require('sequelize');
const { User, Menu, sequelize } = require('../models');
const bcrypt = require('bcrypt');
const logger = require('../config/logger');
const { getCache, setCache, invalidateUserCaches, invalidateCacheKey } = require('../utils/cache');
const redisClient = require('../config/redis');

const menuInclude = {
  model: Menu,
  as: 'menus',
  required: false,
  on: sequelize.literal(`"menus"."id" = ANY("User"."menuIds")`),
  where: { isDeleted: false },
};

// Fetch all users
const getAllUsers = async () => {
  const key = 'users:all';
  const cachedUsers = await getCache(key);
  if (cachedUsers) return cachedUsers;

  const users = await User.findAll({
    where: { isDeleted: false },
    include: [menuInclude],
  });

  await setCache(key, users);
  return users;
};

// Create user
const createUser = async (data) => {
  const newUser = await User.create(data);

  // Invalidate caches
  await invalidateUserCaches();
  await invalidateCacheKey(`user:email:${data.email}`);

  await setCache(`user:${newUser.id}`, newUser);
  await setCache(`user:email:${newUser.email}`, newUser);

  return newUser;
};

// Get user by ID
const getUserById = async (id) => {
  const key = `user:${id}`;
  const cachedUser = await getCache(key);
  if (cachedUser) return cachedUser;

  const user = await User.findOne({
    where: { isDeleted: false, id },
    include: [menuInclude],
  });

  if (user) await setCache(key, user);
  return user;
};

// Get user by email
const getUserByEmail = async (email) => {
  const key = `user:email:${email}`;
  const cachedUser = await getCache(key);
  if (cachedUser) return cachedUser;

  const user = await User.findOne({
    where: { email, isDeleted: false },
  });

  if (user) await setCache(key, user);
  return user;
};

// Update user
const updateUser = async (id, data) => {
  try {
    const [count, [updatedUser]] = await User.update(data, {
      where: { id },
      returning: true,
    });

    if (!updatedUser) return null;

    // Update single-user cache
    await setCache(`user:${id}`, updatedUser);
    await setCache(`user:email:${updatedUser.email}`, updatedUser);

    // Invalidate search & list caches
    const keys = await redisClient.keys('users:*');
    if (keys.length) await redisClient.del(keys);

    return updatedUser;
  } catch (error) {
    logger.error(`Error updating user ${id}:`, error);
    throw error;
  }
};

// Soft delete user
const deleteUser = async (id) => {
  try {
    await User.update({ isDeleted: true }, { where: { id } });

    // Invalidate caches
    await invalidateCacheKey(`user:${id}`);
    await invalidateUserCaches();

    logger.info(`Soft-deleted user ID: ${id}`);
  } catch (error) {
    logger.error(`Error deleting user ${id}:`, error);
    throw error;
  }
};

// Paginated users with caching
const paginatedUsersRepo = async ({ filter = {}, sort = {}, page = {} }) => {
  const cacheKey = `users:filter:${JSON.stringify(filter)}:sort:${JSON.stringify(sort)}:page:${JSON.stringify(page)}`;

  const cachedResult = await getCache(cacheKey);
  if (cachedResult) return cachedResult;

  const where = { isDeleted: false };

  if (filter.id) where.id = filter.id;
  else if (Array.isArray(filter.ids) && filter.ids.length)
    where.id = { [Op.in]: filter.ids };
  else if (filter.search) {
    where[Op.or] = [
      { name: { [Op.iLike]: `%${filter.search}%` } },
      { email: { [Op.iLike]: `%${filter.search}%` } },
    ];
  }

  const order = [[sort.sortBy || 'id', sort.orderBy || 'ASC']];
  const limit = page.pageLimit || 10;
  const offset = (page.pageNumber || 0) * limit;

  const { count, rows } = await User.findAndCountAll({
    where,
    order,
    limit,
    offset,
    include: [menuInclude],
  });

  const result = {
    users: rows,
    total: count,
    totalPages: Math.ceil(count / limit),
    currentPage: page.pageNumber || 0,
  };

  await setCache(cacheKey, result);
  return result;
};

// Upsert user (create or update)
const upsertUserRepo = async (data) => {
  await User.upsert(data, { returning: true });

  const user = await User.findOne({ where: { email: data.email } });
  const created = user.createdAt.getTime() === user.updatedAt.getTime();

  await setCache(`user:email:${data.email}`, user);
  await invalidateUserCaches();

  return { user, created };
};

// Bulk upsert users
const bulkUpsertUsersRepo = async (usersData) => {
  if (!Array.isArray(usersData) || usersData.length === 0) return [];

  // Deduplicate
  const uniqueUsersData = Array.from(new Map(usersData.map(u => [u.email, u])).values());

  // Hash passwords
  const usersWithHashed = await Promise.all(uniqueUsersData.map(async (user) => ({
    ...user,
    password: await bcrypt.hash(user.password, 10),
  })));

  const t = await sequelize.transaction();

  try {
    const existing = await User.findAll({
      where: { email: { [Op.in]: usersWithHashed.map(u => u.email) } },
      transaction: t,
      lock: t.LOCK.UPDATE,
    });

    const existingEmails = new Set(existing.filter(u => !u.isDeleted).map(u => u.email));

    const toUpdate = usersWithHashed.filter(u => existingEmails.has(u.email));
    const toCreate = usersWithHashed.filter(u => !existingEmails.has(u.email));

    if (toUpdate.length)
      await User.bulkCreate(toUpdate, {
        updateOnDuplicate: ['name', 'password', 'gender', 'updatedAt', 'isDeleted'],
        transaction: t,
      });

    if (toCreate.length)
      await User.bulkCreate(toCreate, { transaction: t });

    await t.commit();
    logger.info('Bulk upsert completed');
  } catch (error) {
    await t.rollback();
    logger.error('Bulk upsert failed:', error);
    throw error;
  }

  const users = await User.findAll({
    where: { email: usersWithHashed.map(u => u.email), isDeleted: false },
  });

  await Promise.all(users.map(u => setCache(`user:email:${u.email}`, u)));
  await invalidateUserCaches();

  return users.map(u => ({
    user: u,
    created: u.createdAt.getTime() === u.updatedAt.getTime(),
  }));
};

module.exports = {
  getAllUsers,
  createUser,
  getUserById,
  getUserByEmail,
  updateUser,
  deleteUser,
  paginatedUsersRepo,
  upsertUserRepo,
  bulkUpsertUsersRepo,
};
