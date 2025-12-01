const { DataTypes } = require("sequelize");
const GenderEnum = require("../enums/genderEnum");
const statusEnum = require("../enums/statusEnum");
const roleEnum = require("../enums/roleEnum");
const { beforeCreateHook, beforeUpdateHook } = require("../hooks/userHooks");
const signupTypes = require("../enums/signupTypes");

module.exports = (sequelize) => {
  const User = sequelize.define(
    "users",
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      name: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      email: {
        type: DataTypes.STRING,
        // unique: true,
        allowNull: false,
        validate: {
          isEmail: true,
        },
      },
      password: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      menuIds: {
        type: DataTypes.ARRAY(DataTypes.INTEGER),
        allowNull: true,
        defaultValue: [],
      },
      isDeleted: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
      gender: {
        type: DataTypes.ENUM(...Object.values(GenderEnum)),
        allowNull: true,
      },
      attempts: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
      },
      createdById: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: {
          model: "users",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "SET NULL",
      },
      status: {
        type: DataTypes.ENUM(...Object.values(statusEnum)),
        defaultValue: "ACTIVE",
        allowNull: false,
      },
      role: {
        type: DataTypes.ENUM(...Object.values(roleEnum)),
        defaultValue: "USER",
        allowNull: false,
      },
      providedBy: {
        type: DataTypes.ENUM(...Object.values(signupTypes)),
        defaultValue: "NORMAL",
        allowNull: false,
      },
    },
    {
      define: {
        schema: "testing",
      },
      timestamps: true,
      paranoid: true,
      tableName: "users",
      indexes: [
        // Partial index
        {
          fields: ["email"],
          unique: true,
          where: {
            isDeleted: false,
          },
        },
      ],
      hooks: {
        beforeCreate: beforeCreateHook,
        beforeUpdate: beforeUpdateHook,
      },
    },
  );

  return User;
};

// sanitize response (don’t leak password/attempts to client)
// User.prototype.toJSON = function () {
//   const values = { ...this.get() };
//   delete values.password;
//   delete values.attempts;
//   return values;
// };