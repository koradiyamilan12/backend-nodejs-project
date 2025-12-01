const axios = require("../config/axios");
const { ERROR_MESSAGES } = require("../constants/messages");
const HttpMethod = require("../enums/httpMethods");
const { ThirdpartyError } = require("../utils/errors");
const retryHelper = require("../utils/retryHelper");

async function getAllPostsService() {
  return axios({
    url: "/posts",
    method: HttpMethod.GET,
  });
}

async function getPostByIdService(productId) {
  return axios({
    url: `/posts/${productId}`,
    method: HttpMethod.GET,
  });
}

async function createNewPostService(productData) {
  return axios({
    url: "/posts",
    method: HttpMethod.POST,
    data: {
      ...productData,
    },
  });
}

async function updatePostService(productId, updateData) {
  return axios({
    url: `/posts/${productId}`,
    method: HttpMethod.PUT,
    data: updateData,
  });
}

async function deletePostService(productId) {
  return axios({
    url: `/posts/${productId}`,
    method: HttpMethod.DELETE,
  });
}

async function makeApiRequest({ method, url, body }) {

  if (!method || !Object.values(HttpMethod).includes(method)) {
    throw new ThirdpartyError(ERROR_MESSAGES.INVALID_METHOD);
  }
  if (!url) {
    throw new ThirdpartyError(ERROR_MESSAGES.URL_REQUIRED);
  }

  const response = await retryHelper(
    async() =>
      await axios({
        method,
        url,
        data: body || {},
      }),
    {
      retries: 3,
      delayMs: 1000,
      failFirst: true,
    },
  );

  return response.data;
}

module.exports = {
  getAllPostsService,
  getPostByIdService,
  createNewPostService,
  updatePostService,
  deletePostService,
  makeApiRequest,
};
