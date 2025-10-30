const {
  getAllConversationsService,
  getConversationByIdService,
  createConversationService,
  deleteConversationService,
} = require('../services/conversation.service');

const generalResponse = require('../utils/generalResponse');
const { getOkResponse, getCreatedResponse, getDeletedResponse } = require('../utils/response');
const { SUCCESS_MESSAGES } = require('../constants/messages');
const eventEmitter = require('../utils/eventManager');

const getConversations = async (req, res, next) => {
  try {
    const conversations = await getAllConversationsService(req.user.id);
    return generalResponse(res, conversations, getOkResponse(SUCCESS_MESSAGES.CONVERSATIONS_FETCHED));
  } catch (err) {
    next(err);
  }
};

const getConversationById = async (req, res, next) => {
  try {
    const conversation = await getConversationByIdService(req.params.id, req.user.id);
    return generalResponse(res, conversation, getOkResponse(SUCCESS_MESSAGES.CONVERSATION_FETCHED));
  } catch (err) {
    next(err);
  }
};

const createConversation = async (req, res, next) => {
  try {
    const conversation = await createConversationService(req.body, req.user.id);
    // eventEmitter.emit('conversationCreated', conversation);
    return generalResponse(res, conversation, getCreatedResponse(SUCCESS_MESSAGES.CONVERSATION_CREATED));
  } catch (err) {
    next(err);
  }
};

const deleteConversation = async (req, res, next) => {
  try {
    await deleteConversationService(req.params.id, req.user.id);
    return generalResponse(res, null, getDeletedResponse(SUCCESS_MESSAGES.CONVERSATION_DELETED));
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getConversations,
  getConversationById,
  createConversation,
  deleteConversation,
};