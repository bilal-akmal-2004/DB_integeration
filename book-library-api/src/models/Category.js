const { DataTypes } = require("sequelize");
const { sequelize } = require("../utils/dbConnection");

const Category = sequelize.define(
  "Category",
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
      allowNull: false,
      comment: "Unique identifier for the category",
    },
    name: {
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: true,
      validate: {
        notEmpty: {
          msg: "Category name cannot be empty",
        },
        len: {
          args: [2, 50],
          msg: "Category name must be between 2 and 50 characters",
        },
        is: {
          args: /^[a-zA-Z\s-]+$/i,
          msg: "Category name can only contain letters, spaces, and hyphens",
        },
      },
      comment: "Category name (e.g., Fiction, Science, History)",
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
      validate: {
        len: {
          args: [0, 500],
          msg: "Description cannot exceed 500 characters",
        },
      },
      comment: "Detailed description of the category",
    },
  },
  {
    tableName: "categories",
    timestamps: true,
    underscored: true,
    indexes: [
      {
        unique: true,
        fields: ["name"],
        name: "unique_category_name",
      },
    ],
  },
);

module.exports = Category;
