const { ERROR_MESSAGES } = require("../constants/messages");
const HttpMethod = require("../enums/httpMethods");
const { ThirdpartyError } = require("./errors");

function validateRequestConfig(config) {
  if (!config || typeof config !== "object") {
    throw new ThirdpartyError(ERROR_MESSAGES.REQUEST_CONFIG_ERROR);
  }

  if (!config.url || typeof config.url !== "string") {
    throw new ThirdpartyError(ERROR_MESSAGES.URL_REQUIRED);
  }

  if (!config.method || !Object.values(HttpMethod).includes(config.method)) {
    throw new ThirdpartyError(
      ERROR_MESSAGES.INVALID_METHOD + Object.values(HttpMethod).join(", "),
    );
  }

  return true;
}

module.exports = validateRequestConfig;
