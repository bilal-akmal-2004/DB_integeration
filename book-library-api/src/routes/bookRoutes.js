const express = require("express");
const router = express.Router();
const bookController = require("../controllers/bookController");
const { validateBookId } = require("../middleware/validationMiddleware");

const {
  uploadBookCover,
  handleMulterError,
} = require("../middleware/uploadMiddleware");

/**
 * @swagger
 * /books:
 *   post:
 *     summary: Create a new book
 *     tags: [Books]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - authorId
 *               - language
 *             properties:
 *               title:
 *                 type: string
 *                 example: "Dune"
 *               description:
 *                 type: string
 *               isbn:
 *                 type: string
 *                 example: "9780441013593"
 *               publishedYear:
 *                 type: integer
 *                 example: 1965
 *               pageCount:
 *                 type: integer
 *                 example: 412
 *               language:
 *                 type: string
 *                 example: "English"
 *               authorId:
 *                 type: string
 *                 format: uuid
 *               categoryIds:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: uuid
 *     responses:
 *       201:
 *         description: Book created successfully
 *       400:
 *         description: Validation error
 *       404:
 *         description: Author not found
 *
 *   get:
 *     summary: Get all books with filters
 *     tags: [Books]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search by title or description
 *       - in: query
 *         name: authorId
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Filter by author
 *       - in: query
 *         name: categoryId
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Filter by category
 *       - in: query
 *         name: minYear
 *         schema:
 *           type: integer
 *         description: Minimum published year
 *       - in: query
 *         name: maxYear
 *         schema:
 *           type: integer
 *         description: Maximum published year
 *     responses:
 *       200:
 *         description: List of books
 *
 * /books/{id}/cover:
 *   post:
 *     summary: Upload book cover image
 *     tags: [Book Covers]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               coverImage:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: Cover uploaded successfully
 *       400:
 *         description: Invalid file type or size
 *       404:
 *         description: Book not found
 *
 *   delete:
 *     summary: Delete book cover image
 *     tags: [Book Covers]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Cover deleted successfully
 *       404:
 *         description: Book or cover not found
 */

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
