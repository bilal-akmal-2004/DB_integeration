const express = require("express");
const router = express.Router();
const categoryController = require("../controllers/categoryController");
const { validateCategoryId } = require("../middleware/validationMiddleware");

// Define routes
router.post("/", categoryController.createCategory);
router.get("/", categoryController.getAllCategories);
router.get("/stats", categoryController.getCategoryStats); // Stats route (must come before /:id)
router.get("/:id", validateCategoryId, categoryController.getCategoryById);
router.put("/:id", validateCategoryId, categoryController.updateCategory);
router.delete("/:id", validateCategoryId, categoryController.deleteCategory);

module.exports = router;
