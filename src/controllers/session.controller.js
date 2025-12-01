const sessionService = require("../services/session.service");
const generalResponse = require("../utils/generalResponse");
const { getOkResponse, getCreatedResponse, getUpdatedResponse, getDeletedResponse } = require("../utils/response");
const { SUCCESS_MESSAGES } = require("../constants/messages");

const getSession = async(req, res, next) => {
  try {
    const data = await sessionService.getAllSession();
    return generalResponse(res, data, getOkResponse(SUCCESS_MESSAGES.SESSION_FETCHED));
  } catch (err) {
    next(err);
  }
};

const getSessionById = async(req, res, next) => {
  try {
    const data = await sessionService.getSessionById(req.params.id);
    return generalResponse(res, data, getOkResponse(SUCCESS_MESSAGES.SESSION_FETCHED));
  } catch (err) {
    next(err);
  }
};

const createSession = async(req, res, next) => {
  try {
    const { userId, expiresAt } = req.body || {};
    const expiry = expiresAt ? new Date(expiresAt) : new Date(Date.now() + 24 * 3600 * 1000);
    const data = await sessionService.createSession(userId, expiry);
    return generalResponse(res, data, getCreatedResponse(SUCCESS_MESSAGES.SESSION_CREATED));
  } catch (err) {
    next(err);
  }
};

const updateSession = async(req, res, next) => {
  try {
    const updated = await sessionService.updateSession(req.params.id, req.body);
    return generalResponse(res, updated, getUpdatedResponse(SUCCESS_MESSAGES.SESSION_UPDATED));
  } catch (err) {
    next(err);
  }
};

const deleteSession = async(req, res, next) => {
  try {
    const data = await sessionService.deleteSession(req.params.id);
    return generalResponse(res, data, getDeletedResponse(SUCCESS_MESSAGES.SESSION_DELETED));
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getSession,
  getSessionById,
  createSession,
  updateSession,
  deleteSession,
};