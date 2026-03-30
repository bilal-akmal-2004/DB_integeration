const express = require("express");
const router = express.Router();
const authorController = require("../controllers/authorController");
const { validateAuthorId } = require("../middleware/validationMiddleware");

// Define routes
router.post("/", authorController.createAuthor);
router.get("/", authorController.getAllAuthors);
router.get("/:id", validateAuthorId, authorController.getAuthorById);
router.put("/:id", validateAuthorId, authorController.updateAuthor);
router.delete("/:id", validateAuthorId, authorController.deleteAuthor);

module.exports = router;
