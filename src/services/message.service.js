const {
  getMessagesByConversationId,
  createMessage,
} = require('../repository/messageRepository');

const { BadRequestError } = require('../utils/errors');
const { ERROR_MESSAGES } = require('../constants/messages');
const eventEmitter = require('../utils/eventManager');

const getMessagesByConversationIdService = async (conversationId) => {
  if (!conversationId) {
    throw new BadRequestError(ERROR_MESSAGES.CONVERSATION_ID_REQUIRED);
  }

  const messages = await getMessagesByConversationId(conversationId);
  return messages;
};

const createMessageService = async (data) => {
  const { conversationId, senderId, content } = data;

  if (!conversationId || !senderId || !content) {
    throw new BadRequestError(ERROR_MESSAGES.ALL_FIELDS_REQUIRED);
  }

  const message = await createMessage(data);

  // Emit WS event with conversationId and messageId for broadcasting
  eventEmitter.emit('messageCreated', { conversationId, messageId: message.id });

  return message;
};

module.exports = {
  getMessagesByConversationIdService,
  createMessageService,
};