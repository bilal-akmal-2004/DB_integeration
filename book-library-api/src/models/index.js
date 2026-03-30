const { sequelize } = require("../utils/dbConnection");
const { DataTypes } = require("sequelize");
const Author = require("./Author");
const Category = require("./Category");
const Book = require("./Book");

// Define Associations (Relationships)

// Author - Book (One-to-Many)
Author.hasMany(Book, {
  foreignKey: "authorId",
  as: "books",
  onDelete: "RESTRICT",
  onUpdate: "CASCADE",
});

Book.belongsTo(Author, {
  foreignKey: "authorId",
  as: "author",
});

// Book - Category (Many-to-Many through junction table)
const BookCategory = sequelize.define(
  "BookCategory",
  {
    bookId: {
      type: DataTypes.UUID,
      references: {
        model: "books",
        key: "id",
      },
    },
    categoryId: {
      type: DataTypes.UUID,
      references: {
        model: "categories",
        key: "id",
      },
    },
  },
  {
    tableName: "book_categories",
    timestamps: false,
    underscored: true,
  },
);

Book.belongsToMany(Category, {
  through: BookCategory,
  foreignKey: "bookId",
  otherKey: "categoryId",
  as: "categories",
});

Category.belongsToMany(Book, {
  through: BookCategory,
  foreignKey: "categoryId",
  otherKey: "bookId",
  as: "books",
});

// Export all models and associations
const db = {
  sequelize,
  Author,
  Category,
  Book,
  BookCategory,
};

module.exports = db;
