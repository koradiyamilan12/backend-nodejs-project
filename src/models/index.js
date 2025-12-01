const sequelize = require("../config/db");
const UserModel = require("./user.model");
const SessionModel = require("./session.model");
const MenuModel = require("./menu.model");
const ConfigModel = require("./config.model");
const ConversationModel = require("./conversation.model");
const MessageModel = require("./message.model");
const ConversationParticipantModel = require("./conversationParticipant.model");
const S3FileUploadModel = require("./s3.model");

const User = UserModel(sequelize);
const Session = SessionModel(sequelize);
const Menu = MenuModel(sequelize);
const Config = ConfigModel(sequelize);
const Conversation = ConversationModel(sequelize);
const Message = MessageModel(sequelize);
const ConversationParticipant = ConversationParticipantModel(sequelize);
const S3FileUpload = S3FileUploadModel(sequelize);

// User <-> Session
User.hasMany(Session, {
  foreignKey: "userId",
  as: "sessions",
});
Session.belongsTo(User, {
  foreignKey: "userId",
  as: "user",
});

// User <-> Menu
User.hasMany(Menu, {
  foreignKey: "userId",
  as: "menus",
});
Menu.belongsTo(User, {
  foreignKey: "userId",
  as: "user",
});

// User <-> Message
User.hasMany(Message, {
  foreignKey: "senderId",
  as: "sentMessages",
});

Message.belongsTo(User, {
  foreignKey: "senderId",
  as: "sender",
});

// Conversation <-> Message
Conversation.hasMany(Message, {
  foreignKey: "conversationId",
});

Message.belongsTo(Conversation, {
  foreignKey: "conversationId",
});

// User self-reference
User.belongsTo(User, {
  as: "createdBy",
  foreignKey: "createdById",
});

// Conversation <-> ConversationParticipant <-> User (many-to-many)
Conversation.hasMany(ConversationParticipant, {
  foreignKey: "conversationId",
  as: "participants",
});
ConversationParticipant.belongsTo(Conversation, {
  foreignKey: "conversationId",
  as: "conversation",
});

User.hasMany(ConversationParticipant, {
  foreignKey: "userId",
  as: "conversationParticipants",
});
ConversationParticipant.belongsTo(User, {
  foreignKey: "userId",
  as: "user",
});

// Add participants association to Conversation
Conversation.belongsToMany(User, {
  through: ConversationParticipant,
  foreignKey: "conversationId",
  otherKey: "userId",
  as: "participantUsers",
});
User.belongsToMany(Conversation, {
  through: ConversationParticipant,
  foreignKey: "userId",
  otherKey: "conversationId",
  as: "userConversations",
});

module.exports = { sequelize, User, Session, Menu, Config, Conversation, Message, ConversationParticipant, S3FileUpload };
