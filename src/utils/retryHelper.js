const logger = require("../config/logger");

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function retryHelper(fn, { retries = 3, delayMs = 1000, failFirst = false } = {}) {

  let attempt = 0;

  while (attempt < retries) {
    try {
      if (failFirst && attempt === 1) {
        failFirst = false;
        throw new Error("Simulated error on first attempt");
      }
      return await fn(attempt);
    } catch (error) {
      attempt++;
      if (attempt >= retries) throw error;

      logger.info(`Retry attempt ${attempt} failed: ${error.message}. Retrying in ${delayMs}ms...`);
      await delay(delayMs);
    }
  }
}

module.exports = retryHelper;
