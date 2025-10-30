const CustomError = require('../utils/customError');
const generalResponse = require('../utils/generalResponse');
const {
  getInvalidRequestResponse,
  getInternalServerErrorResponse,
  notFoundResponse,
  unauthorizedResponse,
  forbiddenResponse,
  mailErrorResponse,
  thirdpartyErrorResponse
} = require('../utils/response');
const { ERROR_MESSAGES } = require('../constants/messages');
const {
  BadRequestError,
  NotFoundError,
  UnauthorizedError,
  ForbiddenError,
  MailError,
  ThirdpartyError
} = require('../utils/errors');

// Replace console with a proper logger in production (Winston/Pino)
const logger = console;

const errorResponseMap = new Map([
  [BadRequestError, getInvalidRequestResponse],
  [NotFoundError, notFoundResponse],
  [UnauthorizedError, unauthorizedResponse],
  [ForbiddenError, forbiddenResponse],
  [MailError, mailErrorResponse],
  [ThirdpartyError, thirdpartyErrorResponse]
]);

/**
 * Express reusable error-handling middleware
 */
function errorHandler(err, req, res, next) {
  // Log error details for debugging
  logger.error({
    message: err.message,
    stack: err.stack,
    details: err.details || null,
    path: req.originalUrl,
    method: req.method
  });

  for (const [ErrorClass, responseFn] of errorResponseMap.entries()) {
    if (err instanceof ErrorClass) {
      return generalResponse(res, null, responseFn(err.message));
    }
  }

  // Fallback for unexpected errors
  return generalResponse(
    res, null, getInternalServerErrorResponse(err?.message || ERROR_MESSAGES.SERVER_ERROR)
  );
}

module.exports = errorHandler;
