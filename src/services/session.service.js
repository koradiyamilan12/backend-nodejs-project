const sessionRepository = require('../repository/sessionRepository');
const { NotFoundError, BadRequestError } = require('../utils/errors');
const { ERROR_MESSAGES } = require('../constants/messages');

const getAllSession = async () => {
  return await sessionRepository.getAllSession();
};

const getSessionById = async (id) => {
  if (!id) throw new BadRequestError(ERROR_MESSAGES.INVALID_ID);

  const session = await sessionRepository.getSessionById(id);
  if (!session) throw new NotFoundError(ERROR_MESSAGES.SESSION_NOT_FOUND);

  return session;
};

const createSession = async (userId, expiresAt) => {
  if (!userId) throw new BadRequestError(ERROR_MESSAGES.USER_ID_REQUIRED);

  return await sessionRepository.createSession(userId, expiresAt);
};

const updateSession = async (id, data) => {
  if (!id) throw new BadRequestError(ERROR_MESSAGES.INVALID_ID);

  const updatedSession = await sessionRepository.updateSession(id, data);
  if (!updatedSession) throw new NotFoundError(ERROR_MESSAGES.SESSION_NOT_FOUND);

  return updatedSession;
};

const deleteSession = async (id) => {
  if (!id) throw new BadRequestError(ERROR_MESSAGES.INVALID_ID);

  const deleted = await sessionRepository.deleteSession(id);
  if (!deleted) throw new NotFoundError(ERROR_MESSAGES.SESSION_NOT_FOUND);

  return deleted;
};

const deleteExpiredSessions = async () => {
  return await sessionRepository.deleteExpiredSessions();
};

module.exports = {
  getAllSession,
  getSessionById,
  createSession,
  updateSession,
  deleteSession,
  deleteExpiredSessions,
};
