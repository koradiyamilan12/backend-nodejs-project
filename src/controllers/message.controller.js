const {
  getMessagesByConversationIdService,
  createMessageService,
} = require("../services/message.service");

const generalResponse = require("../utils/generalResponse");
const { getOkResponse, getCreatedResponse } = require("../utils/response");
const { SUCCESS_MESSAGES } = require("../constants/messages");
// const eventEmitter = require('../utils/eventManager');

const getMessages = async(req, res, next) => {
  try {
    const messages = await getMessagesByConversationIdService(req.params.conversationId, req.user.id);
    return generalResponse(res, messages, getOkResponse(SUCCESS_MESSAGES.MESSAGES_FETCHED));
  } catch (err) {
    next(err);
  }
};

const createMessage = async(req, res, next) => {
  try {
    // Ensure senderId is provided from authenticated user
    const payload = { ...req.body, senderId: req.user.id };
    const message = await createMessageService(payload);

    // Trigger WS broadcast
    // eventEmitter.emit('messageCreated', message);

    return generalResponse(res, message, getCreatedResponse(SUCCESS_MESSAGES.MESSAGE_CREATED));
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getMessages,
  createMessage,
};