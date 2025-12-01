const { UnauthorizedError } = require("../utils/errors");
const { ERROR_MESSAGES } = require("../constants/messages");
const logger = require("../config/logger");

/**
 * Middleware to check if user is authenticated via Passport
 */
const isAuthenticated = (req, res, next) => {
  if (req.isAuthenticated && req.isAuthenticated()) {
    logger.debug(`User ${req.user?.id} is authenticated`);
    return next();
  }
  logger.warn("Unauthorized access attempt");
  return next(new UnauthorizedError(ERROR_MESSAGES.TOKEN_REQUIRED));
};

/**
 * Middleware to handle Passport local authentication
 */
const passportLocalAuth = (req, res, next) => {
  if (!req.body.email || !req.body.password) {
    return next(new UnauthorizedError(ERROR_MESSAGES.ALL_FIELDS_REQUIRED));
  }
  next();
};

/**
 * Middleware to handle authentication errors
 */
const handleAuthError = (err, req, res, next) => {
  logger.error("Passport Authentication Error: %o", err);
  if (err.message) {
    return next(new UnauthorizedError(err.message));
  }
  return next(new UnauthorizedError(ERROR_MESSAGES.TOKEN_INVALID));
};

module.exports = {
  isAuthenticated,
  passportLocalAuth,
  handleAuthError,
};
