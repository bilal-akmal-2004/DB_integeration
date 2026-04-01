const express = require("express");
const router = express.Router();
const bookController = require("../controllers/bookController");
const { validateBookId } = require("../middleware/validationMiddleware");

const {
  uploadBookCover,
  handleMulterError,
} = require("../middleware/uploadMiddleware");

// Define routes
router.post("/", bookController.createBook);
router.get("/", bookController.getAllBooks);
router.get("/stats", bookController.getBookStats); // Stats route (must come before /:id)
router.get("/author/:authorId", bookController.getBooksByAuthor);
router.get("/category/:categoryId", bookController.getBooksByCategory);
router.get("/:id", validateBookId, bookController.getBookById);
router.put("/:id", validateBookId, bookController.updateBook);
router.delete("/:id", validateBookId, bookController.deleteBook);

// Book cover routes (must come before /:id to avoid conflicts)
router.post(
  "/:id/cover",
  validateBookId,
  uploadBookCover, // Multer middleware
  handleMulterError, // Handle multer errors
  bookController.uploadBookCover,
);

router.delete("/:id/cover", validateBookId, bookController.deleteBookCover);

router.get("/:id/cover", validateBookId, bookController.getBookCover);

// CRUD routes
router.get("/:id", validateBookId, bookController.getBookById);
router.put("/:id", validateBookId, bookController.updateBook);
router.delete("/:id", validateBookId, bookController.deleteBook);

module.exports = router;
