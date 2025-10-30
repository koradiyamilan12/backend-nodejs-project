const { loginService, logoutService, unblockUserService, googleLoginCallbackService, googleLoginService, facebookLoginService, facebookLoginCallbackService, allTypesSignupService, alltypesLoginService } = require("../services/auth.service");
const { getOkResponse } = require("../utils/response");
const generalResponse = require("../utils/generalResponse");
const { SUCCESS_MESSAGES } = require("../constants/messages");

const login = async (req, res, next) => {
  try {
    const { user, token, sessionId } = await loginService(req.body);
    return generalResponse(res, { user, token, sessionId }, getOkResponse(SUCCESS_MESSAGES.LOGIN_SUCCESS));
  } catch (err) {
    next(err);
  }
};

const logout = async (req, res, next) => {
  try {
    const { sessionId } = req.body;
    await logoutService(sessionId);
    return generalResponse(res, null, getOkResponse(SUCCESS_MESSAGES.LOGOUT_SUCCESS));
  } catch (err) {
    next(err);
  }
};

const unblockUser = async (req, res, next) => {
  try {
    const user = await unblockUserService({ id: req.body.id, currentUser: req.user });
    return generalResponse(res, { user }, getOkResponse(SUCCESS_MESSAGES.UNBLOCK_SUCCESS));
  } catch (err) {
    next(err);
  }
};

const verifyTokenController = async (req, res, next) => {
  try {
    return generalResponse(res, { decoded: req.user }, getOkResponse(SUCCESS_MESSAGES.TOKEN_VALID));
  } catch (err) {
    next(err);
  }
};

const googleLogin = async (req, res, next) => {
  try {
    const url = googleLoginService();
    return res.redirect(url);
  } catch (err) {
    next(err);
  }
};

const googleLoginCallback = async (req, res, next) => {
  try {
    const redirectUrl = await googleLoginCallbackService(req.query.code);
    return res.redirect(redirectUrl);
  } catch (err) {
    next(err);
  }
};

const facebookLogin = async (req, res, next) => {
  try {
    const url = facebookLoginService();
    return res.redirect(url);
  } catch (err) {
    next(err);
  }
};

const facebookLoginCallback = async (req, res, next) => {
  try {
    const redirectUrl = await facebookLoginCallbackService(req.query.code);
    return res.redirect(redirectUrl);
  } catch (err) {
    next(err);
  }
};

const allTypesSignupController = async (req, res, next) => {
  try {
    const user = await allTypesSignupService(req.body);
    return generalResponse(res, user, getOkResponse(SUCCESS_MESSAGES.SIGNUP_SUCCESSFUL))
  } catch (error) {
    next(error)
  }
}

const allTypesLoginController = async (req, res, next) => {
  try {
    const result = await alltypesLoginService(req.body);
    return generalResponse(res, result, getOkResponse(SUCCESS_MESSAGES.LOGIN_SUCCESS));
  } catch (error) {
    next(error)
  }
}

module.exports = {
  login,
  logout,
  unblockUser,
  verifyTokenController,
  googleLogin,
  googleLoginCallback,
  facebookLogin,
  facebookLoginCallback,
  allTypesSignupController,
  allTypesLoginController
};
