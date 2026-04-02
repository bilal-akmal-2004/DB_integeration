const express = require("express");
const router = express.Router();
const authorController = require("../controllers/authorController");
const { validateAuthorId } = require("../middleware/validationMiddleware");

/**
 * @swagger
 * /authors:
 *   post:
 *     summary: Create a new author
 *     tags: [Authors]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *             properties:
 *               name:
 *                 type: string
 *                 example: "Haruki Murakami"
 *               bio:
 *                 type: string
 *                 example: "Japanese writer known for surrealistic fiction"
 *               birthDate:
 *                 type: string
 *                 format: date
 *                 example: "1949-01-12"
 *               nationality:
 *                 type: string
 *                 example: "Japanese"
 *     responses:
 *       201:
 *         description: Author created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                 data:
 *                   $ref: '#/components/schemas/Author'
 *       400:
 *         description: Validation error
 *       409:
 *         description: Author already exists
 *
 *   get:
 *     summary: Get all authors with pagination
 *     tags: [Authors]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Items per page
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search by author name
 *     responses:
 *       200:
 *         description: List of authors
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     totalItems:
 *                       type: integer
 *                     totalPages:
 *                       type: integer
 *                     currentPage:
 *                       type: integer
 *                     itemsPerPage:
 *                       type: integer
 *                     authors:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Author'
 */

// Define routes
router.post("/", authorController.createAuthor);
router.get("/", authorController.getAllAuthors);
router.get("/:id", validateAuthorId, authorController.getAuthorById);
router.put("/:id", validateAuthorId, authorController.updateAuthor);
router.delete("/:id", validateAuthorId, authorController.deleteAuthor);

module.exports = router;
