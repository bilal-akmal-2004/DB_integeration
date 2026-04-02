const express = require("express");
const router = express.Router();
const categoryController = require("../controllers/categoryController");
const { validateCategoryId } = require("../middleware/validationMiddleware");

/**
 * @swagger
 * /categories:
 *   post:
 *     summary: Create a new category
 *     tags: [Categories]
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
 *                 example: "Science Fiction"
 *               description:
 *                 type: string
 *                 example: "Fiction based on imagined future scientific advances"
 *     responses:
 *       201:
 *         description: Category created successfully
 *       400:
 *         description: Validation error
 *       409:
 *         description: Category already exists
 *
 *   get:
 *     summary: Get all categories
 *     tags: [Categories]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *         description: Items per page
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search by name or description
 *       - in: query
 *         name: includeBooks
 *         schema:
 *           type: boolean
 *         description: Include books in response
 *     responses:
 *       200:
 *         description: List of categories
 *
 * /categories/stats:
 *   get:
 *     summary: Get category statistics
 *     tags: [Categories]
 *     responses:
 *       200:
 *         description: Category statistics with book counts
 */

// Define routes
router.post("/", categoryController.createCategory);
router.get("/", categoryController.getAllCategories);
router.get("/stats", categoryController.getCategoryStats); // Stats route (must come before /:id)
router.get("/:id", validateCategoryId, categoryController.getCategoryById);
router.put("/:id", validateCategoryId, categoryController.updateCategory);
router.delete("/:id", validateCategoryId, categoryController.deleteCategory);

module.exports = router;
