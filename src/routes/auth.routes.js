const express = require("express");
const {
  login,
  unblockUser,
  logout,
  googleLogin,
  googleLoginCallback,
  verifyTokenController,
  allTypesSignupController,
  allTypesLoginController,
  passportLocalLogin,
  passportGoogleCallback,
  passportFacebookCallback,
  passportLogout,
} = require("../controllers/auth.controller");
const authMiddleware = require("../middlewares/authMiddleware");
const { isAuthenticated } = require("../middlewares/passportMiddleware");
const passport = require("passport");
const router = express.Router();

// Traditional authentication
router.post("/login", login);
router.post("/logout", authMiddleware, logout);
router.post("/unblock", authMiddleware, unblockUser);
router.get("/verify", authMiddleware, verifyTokenController);

// Passport Local Strategy
router.post("/passport/login", passport.authenticate("local", { session: false }), passportLocalLogin);

// Passport Google Strategy
router.get("/passport/google", passport.authenticate("google", { scope: ["profile", "email"] }));
router.get("/passport/google/callback", passport.authenticate("google", { failureRedirect: "/api/auth/passport/login/failed", session: false }), passportGoogleCallback);

// Passport Facebook Strategy
router.get("/passport/facebook", passport.authenticate("facebook", { scope: ["email"] }));
router.get("/passport/facebook/callback", passport.authenticate("facebook", { failureRedirect: "/api/auth/passport/login/failed", session: false }), passportFacebookCallback);

// Passport session-based logout
router.post("/passport/logout", isAuthenticated, passportLogout);

// Existing OAuth flow (can be deprecated)
router.get("/google/callback", googleLoginCallback);
router.get("/google", googleLogin);

router.post("/signup", allTypesSignupController);
router.post("/logins", allTypesLoginController);

module.exports = router;
