const { ERROR_MESSAGES } = require("../constants/messages");
const { googleLoginService, facebookLoginService, googleLoginCallbackService, facebookLoginCallbackService, loginService } = require("./auth.service");
const AUTH_TYPES = require("../enums/authTypes");
const { BadRequestError } = require("../utils/errors");

const authLoginType = async({ type, payload }) => {
  switch (type) {
  case AUTH_TYPES.NORMAL:
    return await loginService(payload);
  case AUTH_TYPES.GOOGLE:
    return { redirectUrl: googleLoginService() };
  case AUTH_TYPES.FACEBOOK:
    return { redirectUrl: facebookLoginService() };
  default:
    throw new BadRequestError(ERROR_MESSAGES.INVALID_LOGIN_TYPE);
  }
};

const authLoginTypeCallback = async({ type, code }) => {
  switch (type) {
  case AUTH_TYPES.GOOGLE:
    return await googleLoginCallbackService(code);
  case AUTH_TYPES.FACEBOOK:
    return await facebookLoginCallbackService(code);
  default:
    throw new BadRequestError(ERROR_MESSAGES.INVALID_CALLBACK_TYPE);
  }
};

module.exports = {
  authLoginType,
  authLoginTypeCallback,
};