const {
  getAllPostsService,
  createNewPostService,
  getPostByIdService,
  updatePostService,
  deletePostService,
  makeApiRequest,
} = require("../services/thirdPartyApi.service");

const generalResponse = require("../utils/generalResponse");
const {
  getOkResponse,
  getCreatedResponse,
  getUpdatedResponse,
  getDeletedResponse,
} = require("../utils/response");

const safeData = require("../utils/safeData");
const { SUCCESS_MESSAGES } = require("../constants/messages");

const getPosts = async (req, res, next) => {
  try {
    const response = await getAllPostsService();
    const products = response?.data || response;
    return generalResponse(res, safeData(products), getOkResponse(SUCCESS_MESSAGES.PRODUCT_FETCHED));
  } catch (err) {
    next(err);
  }
};

const getPostById = async (req, res, next) => {
  try {
    const response = await getPostByIdService(req.params.id);
    const product = response?.data || response; // extract actual data
    return generalResponse(res, safeData(product), getOkResponse(SUCCESS_MESSAGES.PRODUCT_FETCHED));
  } catch (err) {
    next(err);
  }
};

const createPost = async (req, res, next) => {
  try {
    const response = await createNewPostService(req.body, req?.user?.id);
    const product = response?.data || response;
    return generalResponse(res, safeData(product), getCreatedResponse(SUCCESS_MESSAGES.PRODUCT_CREATED));
  } catch (err) {
    next(err);
  }
};

const updatePost = async (req, res, next) => {
  try {
    const result = await updatePostService(req.params.id, req.body);

    const product = result?.data || result;

    return generalResponse(
      res,
      safeData(product),
      getUpdatedResponse(SUCCESS_MESSAGES.PRODUCT_UPDATED)
    );
  } catch (err) {
    next(err);
  }
};


const deletePost = async (req, res, next) => {
  try {
    await deletePostService(req.params.id);
    return generalResponse(res, null, getDeletedResponse(SUCCESS_MESSAGES.PRODUCT_DELETED));
  } catch (err) {
    next(err);
  }
};

const sendApiRequest = async (req, res, next) => {
  try {
    const data = await makeApiRequest(req.body);

    return generalResponse(
      res,
      data,
      getOkResponse(SUCCESS_MESSAGES.API_REQUEST_SUCCESS)
    );
  } catch (err) {
    next(err);
  }
};

module.exports = {
  createPost,
  getPosts,
  getPostById,
  updatePost,
  deletePost,
  sendApiRequest
};
