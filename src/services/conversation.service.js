const {
  getAllConversations,
  getConversationById,
  createConversation,
  deleteConversation,
} = require('../repository/conversationRepository');

const { BadRequestError, NotFoundError } = require('../utils/errors');
const { ERROR_MESSAGES } = require('../constants/messages');

const getAllConversationsService = async () => {
  return await getAllConversations();
};

const getConversationByIdService = async (id) => {
  const conversation = await getConversationById(id);
  if (!conversation) throw new NotFoundError(ERROR_MESSAGES.CONVERSATION_NOT_FOUND);
  return conversation;
};

const createConversationService = async (data) => {
  const { name, participants } = data;

  if (!name || !Array.isArray(participants) || participants.length === 0) {
    throw new BadRequestError(ERROR_MESSAGES.INVALID_CONVERSATION_DATA);
  }

  return await createConversation(data);
};

const deleteConversationService = async (id) => {
  const existingConversation = await getConversationById(id);
  if (!existingConversation) throw new NotFoundError(ERROR_MESSAGES.CONVERSATION_NOT_FOUND);
  await deleteConversation(id);
};

module.exports = {
  getAllConversationsService,
  getConversationByIdService,
  createConversationService,
  deleteConversationService,
};