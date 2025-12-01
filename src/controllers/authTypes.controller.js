const logger = require("../config/logger");
const { authLoginType, authLoginTypeCallback } = require("../services/authTypes.service");

const loginHandler = async(req, res, next) => {
  try {
    const { type } = req.params;

    const data = req.body;
    logger.info("type: %o", type);
    logger.info("type: %o", data);
    const result = await authLoginType({ type, data });
    res.json(result);
  } catch (err) {
    next(err);
  }
};

const callBackHandler = async(req, res, next) => {
  try {
    const { type } = req.params;
    const { code } = req.query;
    logger.info("type %o", type);
    logger.info("code %o", code);
    const redirectUrl = await authLoginTypeCallback({ type, code });
    res.redirect(redirectUrl);
  } catch (err) {
    next(err);
  }
};

module.exports = {
  loginHandler,
  callBackHandler,
};