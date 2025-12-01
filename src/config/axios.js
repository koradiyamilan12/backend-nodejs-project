const axios = require("axios");
const validateRequestConfig = require("../utils/validateRequest");
const logger = require("./logger");

const axiosApi = axios.create({
  baseURL: "https://jsonplaceholder.typicode.com/",
  headers: { "Content-Type": "application/json" },
});

// Request interceptor: validate before sending (bind to instance)
axiosApi.interceptors.request.use(
  (config) => {
    validateRequestConfig(config);
    return config;
  },
  (error) => Promise.reject(error),
);

// Response interceptor (bind to instance)
axiosApi.interceptors.response.use(
  (response) => response,
  (error) => {
    logger.error("API Error: %o", error.message);
    return Promise.reject(error);
  },
);

module.exports = axiosApi;
