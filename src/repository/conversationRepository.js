const { Conversation } = require('../models');

const getAllConversations = async () => {
  return await Conversation.findAll({ where: { isDeleted: false } });
};

const getConversationById = async (id) => {
  return await Conversation.findOne({ where: { id, isDeleted: false } });
};

const createConversation = async (data) => {
  return await Conversation.create(data);
};

const deleteConversation = async (id) => {
  await Conversation.update({ isDeleted: true }, { where: { id } });
};

module.exports = {
  getAllConversations,
  getConversationById,
  createConversation,
  deleteConversation,
};