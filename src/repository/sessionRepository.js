const { Session, User } = require('../models/index');

const getAllSessions = async () => {
  return await Session.findAll({
    where: { isDeleted: false },
    include: [{
      model: User,
      as: 'user',
      attributes: ['id', 'name', 'email'],
      where: { isDeleted: false },
    }],
  });
};

const getSessionById = async (id) => {
  return await Session.findOne({
    where: { id, isDeleted: false },
    include: [{
      model: User,
      as: 'user',
      attributes: ['id', 'name', 'email'],
      where: { isDeleted: false }
    }],
  });
};

const createSession = async (userId, expiresAt) => {
  return await Session.create({
    userId,
    loginAt: new Date(),
    isActive: true,
    logoutAt: null,
    expiresAt,
  });
};

const updateSession = async (id, data) => {
  const [count, [updatedSession]] = await Session.update(data, {
    where: { id, isDeleted: false },
    returning: true,
  });
  return count ? updatedSession : null;
};

const logoutSession = async (id) => {
  const logoutAt = new Date();
  const [count, [updatedSession]] = await Session.update(
    { logoutAt, isActive: false, isDeleted: true },
    { where: { id }, returning: true }
  );
  return count ? updatedSession : null;
};

module.exports = {
  getAllSessions,
  getSessionById,
  createSession,
  updateSession,
  logoutSession,
};
