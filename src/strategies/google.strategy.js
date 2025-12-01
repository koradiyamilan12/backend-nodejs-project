const GoogleStrategy = require("passport-google-oauth").OAuth2Strategy;
const { getUserByEmail, createUser } = require("../repository/authRepository");
const logger = require("../config/logger");

const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
const GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET;
const GOOGLE_CALLBACK_URL = process.env.GOOGLE_CALLBACK_URL || "http://localhost:3000/api/auth/google/callback";

module.exports = new GoogleStrategy(
  {
    clientID: GOOGLE_CLIENT_ID,
    clientSecret: GOOGLE_CLIENT_SECRET,
    callbackURL: GOOGLE_CALLBACK_URL,
  },
  async (accessToken, refreshToken, profile, done) => {
    try {
      logger.info("Google Strategy - Profile: %o", JSON.stringify(profile));

      const email = profile?.emails?.[0]?.value;
      if (!email) {
        return done(null, false, { message: "No email provided by Google" });
      }

      let user = await getUserByEmail(email);

      if (!user) {
        // Create new user from Google profile
        user = await createUser({
          name: profile?.displayName || `${profile?.name?.givenName} ${profile?.name?.familyName}`.trim(),
          email: email,
          password: Math.random().toString(36).slice(-8), // Random password for OAuth users
          gender: "MALE",
          providedBy: "GOOGLE",
        });
        logger.info(`New Google user created: ${email}`);
      }

      return done(null, user);
    } catch (err) {
      logger.error("Google Strategy Error: %o", err);
      return done(err);
    }
  }
);
