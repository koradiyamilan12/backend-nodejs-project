const FacebookStrategy = require("passport-facebook").Strategy;
const { getUserByEmail, createUser } = require("../repository/authRepository");
const logger = require("../config/logger");

const FACEBOOK_CLIENT_ID = process.env.FACEBOOK_CLIENT_ID;
const FACEBOOK_CLIENT_SECRET = process.env.FACEBOOK_CLIENT_SECRET;
const FACEBOOK_CALLBACK_URL = process.env.FACEBOOK_CALLBACK_URL || "http://localhost:3000/api/auth/facebook/callback";

module.exports = new FacebookStrategy(
  {
    clientID: FACEBOOK_CLIENT_ID,
    clientSecret: FACEBOOK_CLIENT_SECRET,
    callbackURL: FACEBOOK_CALLBACK_URL,
    profileFields: ["id", "displayName", "email", "picture.type(large)"],
  },
  async (accessToken, refreshToken, profile, done) => {
    try {
      logger.info("Facebook Strategy - Profile: %o", JSON.stringify(profile));

      const email = profile?.emails?.[0]?.value;
      if (!email) {
        return done(null, false, { message: "No email provided by Facebook" });
      }

      let user = await getUserByEmail(email);

      if (!user) {
        // Create new user from Facebook profile
        user = await createUser({
          name: profile?.displayName,
          email: email,
          password: Math.random().toString(36).slice(-8), // Random password for OAuth users
          gender: "MALE",
          providedBy: "FACEBOOK",
        });
        logger.info(`New Facebook user created: ${email}`);
      }

      return done(null, user);
    } catch (err) {
      logger.error("Facebook Strategy Error: %o", err);
      return done(err);
    }
  }
);
