const { DataTypes } = require("sequelize");

module.exports = (sequelize) => {
  const ConversationParticipant = sequelize.define("conversation_participants", {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    conversationId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: "conversations", key: "id" },
      onUpdate: "CASCADE",
      onDelete: "CASCADE",
    },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: "Users", key: "id" },
      onUpdate: "CASCADE",
      onDelete: "CASCADE",
    },
  }, {
    tableName: "conversation_participants",
    timestamps: true,
  });

  return ConversationParticipant;
};
