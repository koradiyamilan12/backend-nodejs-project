const { DataTypes } = require("sequelize");

module.exports = (sequelize) => {
  return sequelize.define(
    "menus",
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      itemName: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      itemDescription: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      price: {
        type: DataTypes.FLOAT,
        allowNull: false,
      },
      isAvailable: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
      },
      isDeleted: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
    },
    {
      timestamps: true,
      paranoid: true,
      tableName: "menus",
      indexes: [
        {
          // B-Tree index on itemName
          // Best for equality and range queries (e.g., WHERE itemName = 'Burger')
          name: "idx_itemName_btree",
          fields: ["itemName"],
          using: "BTREE",
        },
        {
          // Hash index on price
          // Efficient for exact match queries (e.g., WHERE price = 9.99)
          // Not suitable for range queries (e.g., price > 10)
          name: "idx_price_hash",
          fields: ["price"],
          using: "HASH",
        },
        {
          // GIST index for full-text search on itemDescription
          // Supports operations like text search and ranking
          // Useful for queries like WHERE to_tsvector('english', itemDescription) @@ to_tsquery('pizza')
          name: "idx_itemDescription_gist",
          fields: [sequelize.literal("to_tsvector('english', \"itemDescription\")")],
          using: "GIST",
        },
        {
          // GIN index for full-text search on itemDescription
          // Faster than GIST for large text columns with lots of words
          // Ideal for full-text search queries
          name: "idx_itemDescription_gin",
          fields: [sequelize.literal("to_tsvector('english', \"itemDescription\")")],
          using: "GIN",
        },
        {
          // BRIN index on createdAt
          // Best for very large tables with chronological data
          // Great for queries like WHERE createdAt BETWEEN '2025-01-01' AND '2025-09-01'
          name: "idx_createdAt_brin",
          fields: ["createdAt"],
          using: "BRIN",
        },
      ],
    },
  );
};
