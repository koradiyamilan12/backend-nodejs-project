const { Message } = require('../models');

const getMessagesByConversationId = async (conversationId) => {
  return await Message.findAll({
    where: { conversationId, isDeleted: false },
    include: [
      {
        model: require('../models').User,
        as: 'sender',
        attributes: ['id', 'name', 'email'],
      },
    ],
    order: [['createdAt', 'ASC']],
  });
};

const createMessage = async (data) => {
  return await Message.create(data);
};

module.exports = {
  getMessagesByConversationId,
  createMessage,
};