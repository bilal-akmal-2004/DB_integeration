const express = require("express");
const router = express.Router();
const bookController = require("../controllers/bookController");
const { validateBookId } = require("../middleware/validationMiddleware");

// Define routes
router.post("/", bookController.createBook);
router.get("/", bookController.getAllBooks);
router.get("/stats", bookController.getBookStats); // Stats route (must come before /:id)
router.get("/author/:authorId", bookController.getBooksByAuthor);
router.get("/category/:categoryId", bookController.getBooksByCategory);
router.get("/:id", validateBookId, bookController.getBookById);
router.put("/:id", validateBookId, bookController.updateBook);
router.delete("/:id", validateBookId, bookController.deleteBook);

module.exports = router;
