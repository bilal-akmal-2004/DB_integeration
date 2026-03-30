const { DataTypes, Op } = require("sequelize");
const { sequelize } = require("../utils/dbConnection");

const Book = sequelize.define(
  "Book",
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
      allowNull: false,
      comment: "Unique identifier for the book",
    },
    title: {
      type: DataTypes.STRING(200),
      allowNull: false,
      validate: {
        notEmpty: {
          msg: "Book title cannot be empty",
        },
        len: {
          args: [1, 200],
          msg: "Book title must be between 1 and 200 characters",
        },
      },
      comment: "Book title",
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
      comment: "Book description/summary",
    },
    isbn: {
      type: DataTypes.STRING(13),
      allowNull: true,
      unique: true,
      validate: {
        len: {
          args: [10, 13],
          msg: "ISBN must be 10 or 13 characters",
        },
        is: {
          args: /^(?:\d{10}|\d{13})$/,
          msg: "ISBN must contain only numbers and be 10 or 13 digits long",
        },
      },
      comment: "International Standard Book Number",
    },
    publishedYear: {
      type: DataTypes.INTEGER,
      allowNull: true,
      validate: {
        isInt: {
          msg: "Published year must be an integer",
        },
        min: {
          args: [1450],
          msg: "Published year must be after 1450 (first printed book)",
        },
        max: {
          args: [new Date().getFullYear()],
          msg: `Published year cannot be after ${new Date().getFullYear()}`,
        },
      },
      comment: "Year of publication",
    },
    pageCount: {
      type: DataTypes.INTEGER,
      allowNull: true,
      validate: {
        isInt: {
          msg: "Page count must be an integer",
        },
        min: {
          args: [1],
          msg: "Page count must be at least 1",
        },
        max: {
          args: [10000],
          msg: "Page count cannot exceed 10,000 pages",
        },
      },
      comment: "Total number of pages",
    },
    language: {
      type: DataTypes.STRING(50),
      allowNull: false,
      defaultValue: "English",
      validate: {
        len: {
          args: [2, 50],
          msg: "Language must be between 2 and 50 characters",
        },
      },
      comment: "Book language",
    },
    coverImageUrl: {
      type: DataTypes.STRING(500),
      allowNull: true,
      validate: {
        isUrl: {
          msg: "Cover image URL must be a valid URL",
        },
        len: {
          args: [0, 500],
          msg: "URL cannot exceed 500 characters",
        },
      },
      comment: "Google Cloud Storage URL for book cover image",
    },
    authorId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: "authors",
        key: "id",
      },
      onUpdate: "CASCADE",
      onDelete: "RESTRICT",
      comment: "Foreign key reference to author",
    },
  },
  {
    tableName: "books",
    timestamps: true,
    underscored: true,
    indexes: [
      {
        fields: ["title"],
        name: "idx_books_title",
      },
      {
        fields: ["author_id"],
        name: "idx_books_author_id",
      },
      {
        fields: ["published_year"],
        name: "idx_books_published_year",
      },
      {
        unique: true,
        fields: ["isbn"],
        name: "unique_book_isbn",
        where: {
          isbn: { [Op.ne]: null },
        },
      },
    ],
  },
);

module.exports = Book;
