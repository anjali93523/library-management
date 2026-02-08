const express = require("express");
const {
  createBook,
  getBooks,
  updateBook,
  deleteBook,
} = require("../controllers/book.controller");

const { protect } = require("../controllers/auth.controller");

const router = express.Router();

router.post("/", protect, createBook);
router.get("/", protect, getBooks);
router.put("/:id", protect, updateBook);
router.delete("/:id", protect, deleteBook);

module.exports = router;
