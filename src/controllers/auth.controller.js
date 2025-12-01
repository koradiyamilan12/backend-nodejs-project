const { loginService, logoutService, unblockUserService, googleLoginCallbackService, googleLoginService, facebookLoginService, facebookLoginCallbackService, allTypesSignupService, alltypesLoginService } = require("../services/auth.service");
const { getOkResponse } = require("../utils/response");
const generalResponse = require("../utils/generalResponse");
const { SUCCESS_MESSAGES } = require("../constants/messages");
const { generateToken } = require("../utils/jwt");
const { createSession } = require("../repository/sessionRepository");
const logger = require("../config/logger");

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
    return generalResponse(res, user, getOkResponse(SUCCESS_MESSAGES.SIGNUP_SUCCESSFUL));
  } catch (error) {
    next(error);
  }
};

const allTypesLoginController = async (req, res, next) => {
  try {
    const result = await alltypesLoginService(req.body);
    return generalResponse(res, result, getOkResponse(SUCCESS_MESSAGES.LOGIN_SUCCESS));
  } catch (error) {
    next(error);
  }
};

// Passport Local Strategy Handler
const passportLocalLogin = async (req, res, next) => {
  try {
    const user = req.user;
    if (!user) {
      return generalResponse(res, null, { statusCode: 401, message: "Authentication failed" });
    }

    const expiresInHours = Number(process.env.SESSION_EXPIRE_HOURS) || 24;
    const expiresAt = new Date(Date.now() + expiresInHours * 3600 * 1000);

    const token = generateToken(
      {
        id: user.id,
        role: user.role,
      },
      {
        expiresIn: expiresInHours * 3600,
      },
    );

    const session = await createSession(user.id, expiresAt);

    logger.info(`User ${user.email} logged in via Passport Local`);
    return generalResponse(res, { user, token, sessionId: session.id }, getOkResponse(SUCCESS_MESSAGES.LOGIN_SUCCESS));
  } catch (err) {
    logger.error("Passport Local Login Error: %o", err);
    next(err);
  }
};

// Passport Google Strategy Callback Handler
const passportGoogleCallback = async (req, res, next) => {
  try {
    const user = req.user;
    if (!user) {
      return res.redirect("/api/auth/passport/login/failed");
    }

    const expiresInHours = Number(process.env.SESSION_EXPIRE_HOURS) || 24;
    const expiresAt = new Date(Date.now() + expiresInHours * 3600 * 1000);

    const token = generateToken(
      {
        id: user.id,
        role: user.role,
      },
      {
        expiresIn: expiresInHours * 3600,
      },
    );

    const session = await createSession(user.id, expiresAt);

    const frontendRedirectUrl = process.env.FRONTEND_REDIRECT_URL || "/callback.html";
    const redirectUrl = `${frontendRedirectUrl}?token=${encodeURIComponent(token)}&sessionId=${encodeURIComponent(session.id)}&user=${encodeURIComponent(JSON.stringify(user))}`;

    logger.info(`User ${user.email} logged in via Google Passport`);
    return res.redirect(redirectUrl);
  } catch (err) {
    logger.error("Passport Google Callback Error: %o", err);
    next(err);
  }
};

// Passport Facebook Strategy Callback Handler
const passportFacebookCallback = async (req, res, next) => {
  try {
    const user = req.user;
    if (!user) {
      return res.redirect("/api/auth/passport/login/failed");
    }

    const expiresInHours = Number(process.env.SESSION_EXPIRE_HOURS) || 24;
    const expiresAt = new Date(Date.now() + expiresInHours * 3600 * 1000);

    const token = generateToken(
      {
        id: user.id,
        role: user.role,
      },
      {
        expiresIn: expiresInHours * 3600,
      },
    );

    const session = await createSession(user.id, expiresAt);

    const frontendRedirectUrl = process.env.FRONTEND_REDIRECT_URL || "/callback.html";
    const redirectUrl = `${frontendRedirectUrl}?token=${encodeURIComponent(token)}&sessionId=${encodeURIComponent(session.id)}&user=${encodeURIComponent(JSON.stringify(user))}`;

    logger.info(`User ${user.email} logged in via Facebook Passport`);
    return res.redirect(redirectUrl);
  } catch (err) {
    logger.error("Passport Facebook Callback Error: %o", err);
    next(err);
  }
};

// Passport Logout Handler
const passportLogout = async (req, res, next) => {
  try {
    const user = req.user;
    logger.info(`User ${user?.id} logged out via Passport`);

    req.logout((err) => {
      if (err) {
        logger.error("Logout Error: %o", err);
        return next(err);
      }
      return generalResponse(res, null, getOkResponse(SUCCESS_MESSAGES.LOGOUT_SUCCESS));
    });
  } catch (err) {
    logger.error("Passport Logout Error: %o", err);
    next(err);
  }
};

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
  allTypesLoginController,
  passportLocalLogin,
  passportGoogleCallback,
  passportFacebookCallback,
  passportLogout,
};
