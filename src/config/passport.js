const passport = require("passport");
const LocalStrategy = require("../strategies/local.strategy");
const GoogleStrategy = require("../strategies/google.strategy");
const FacebookStrategy = require("../strategies/facebook.strategy");
const { getUserById } = require("../repository/authRepository");
const logger = require("../config/logger");

// Serialize user for session storage
passport.serializeUser((user, done) => {
  try {
    logger.debug(`Serializing user: ${user.id}`);
    done(null, user.id);
  } catch (err) {
    logger.error("Serialize Error: %o", err);
    done(err);
  }
});

// Deserialize user from session
passport.deserializeUser(async (id, done) => {
  try {
    logger.debug(`Deserializing user: ${id}`);
    const user = await getUserById(id);
    done(null, user);
  } catch (err) {
    logger.error("Deserialize Error: %o", err);
    done(err);
  }
});

// Register strategies
passport.use("local", LocalStrategy);
passport.use("google", GoogleStrategy);
passport.use("facebook", FacebookStrategy);

module.exports = passport;
