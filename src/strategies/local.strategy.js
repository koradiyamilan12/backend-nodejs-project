const LocalStrategy = require("passport-local").Strategy;
const { getUserByEmail } = require("../repository/authRepository");
const { comparePassword } = require("../utils/hashPassword");
const { BadRequestError } = require("../utils/errors");
const { ERROR_MESSAGES } = require("../constants/messages");
const { getConfigValue } = require("../services/config.service");
const logger = require("../config/logger");

module.exports = new LocalStrategy(
  {
    usernameField: "email",
    passwordField: "password",
  },
  async (email, password, done) => {
    try {
      if (!email || !password) {
        return done(null, false, { message: ERROR_MESSAGES.ALL_FIELDS_REQUIRED });
      }

      const user = await getUserByEmail(email);
      if (!user) {
        return done(null, false, { message: ERROR_MESSAGES.INVALID_CREDENTIALS });
      }

      const maxAttempts = Number(await getConfigValue("MAX_LOGIN_ATTEMPTS")) || 5;
      if (user.attempts >= maxAttempts) {
        return done(null, false, { message: ERROR_MESSAGES.ACCOUNT_LOCKED });
      }

      const isMatch = await comparePassword(password, user.password);
      if (!isMatch) {
        logger.warn(`Failed login attempt for user: ${email}`);
        return done(null, false, { message: ERROR_MESSAGES.INVALID_CREDENTIALS });
      }

      logger.info(`User ${email} authenticated successfully`);
      return done(null, user);
    } catch (err) {
      logger.error("Local Strategy Error: %o", err);
      return done(err);
    }
  }
);
