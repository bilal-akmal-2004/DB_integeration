const { DataTypes } = require("sequelize");
const { sequelize } = require("../utils/dbConnection");

const Author = sequelize.define(
  "Author",
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
      allowNull: false,
      comment: "Unique identifier for the author",
    },
    name: {
      type: DataTypes.STRING(100),
      allowNull: false,
      validate: {
        notEmpty: {
          msg: "Author name cannot be empty",
        },
        len: {
          args: [2, 100],
          msg: "Author name must be between 2 and 100 characters",
        },
      },
      comment: "Full name of the author",
    },
    bio: {
      type: DataTypes.TEXT,
      allowNull: true,
      validate: {
        len: {
          args: [0, 1000],
          msg: "Bio cannot exceed 1000 characters",
        },
      },
      comment: "Biography of the author",
    },
    birthDate: {
      type: DataTypes.DATEONLY,
      allowNull: true,
      validate: {
        isDate: {
          msg: "Birth date must be a valid date",
        },
        isBefore: {
          args: new Date().toISOString().split("T")[0],
          msg: "Birth date cannot be in the future",
        },
      },
      comment: "Author's date of birth",
    },
    nationality: {
      type: DataTypes.STRING(50),
      allowNull: true,
      validate: {
        len: {
          args: [0, 50],
          msg: "Nationality cannot exceed 50 characters",
        },
      },
      comment: "Author's country of origin",
    },
  },
  {
    tableName: "authors",
    timestamps: true, // Automatically adds createdAt and updatedAt
    paranoid: true, // Set to true for soft deletes
    underscored: true, // Use snake_case for column names
    indexes: [
      {
        unique: true,
        fields: ["name"],
        name: "unique_author_name",
      },
    ],
  },
);

module.exports = Author;
