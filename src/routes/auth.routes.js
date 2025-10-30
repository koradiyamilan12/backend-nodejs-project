const express = require('express');
const { login, unblockUser, logout, googleLogin, googleLoginCallback, verifyTokenController, facebookLogin, facebookLoginCallback, handleAuthTypes, allTypesSignupController, allTypesLoginController } = require('../controllers/auth.controller');
const authMiddleware = require('../middlewares/authMiddleware');
const { loginHandler, callBackHandler } = require('../controllers/authTypes.controller');
const router = express.Router();

// router.post('/login', login);
router.post('/logout', authMiddleware, logout);
router.post('/unblock', authMiddleware, unblockUser);
router.get('/verify', authMiddleware, verifyTokenController);

router.get('/google/callback', googleLoginCallback);
router.get('/google', googleLogin);

router.get("/facebook/callback", facebookLoginCallback);
router.get("/facebook", facebookLogin);

// router.get('/:type', loginHandler);
// router.get('/:type/callback', callBackHandler);

// router.post("/signup", allTypesSignupController);
// router.post("/login", allTypesLoginController);

module.exports = router;
