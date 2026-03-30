const express = require("express");
const router = express.Router();
const { Author, Category, Book } = require("../models");
const { logger } = require("../utils/logger");

// Get all authors with their books
router.get("/authors", async (req, res) => {
  try {
    const authors = await Author.findAll({
      include: [{ model: Book, as: "books" }],
    });
    res.json({
      success: true,
      count: authors.length,
      data: authors,
    });
  } catch (error) {
    logger.error("Error fetching authors:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get all categories with their books
router.get("/categories", async (req, res) => {
  try {
    const categories = await Category.findAll({
      include: [{ model: Book, as: "books" }],
    });
    res.json({
      success: true,
      count: categories.length,
      data: categories,
    });
  } catch (error) {
    logger.error("Error fetching categories:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get all books with authors and categories
router.get("/books", async (req, res) => {
  try {
    const books = await Book.findAll({
      include: [
        { model: Author, as: "author" },
        { model: Category, as: "categories" },
      ],
    });
    res.json({
      success: true,
      count: books.length,
      data: books,
    });
  } catch (error) {
    logger.error("Error fetching books:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
