const express = require("express");
const router = express.Router();
const { protect } = require("../controllers/auth.controller");
const {
  createIssue,
  returnBook,
  getAllIssues,
  getUserIssues,
} = require("../controllers/issue.controller");

// Issue a book
router.post("/", protect, createIssue);

// Return a book
router.put("/return/:id", protect, returnBook);

// Get all issues (for admin/librarian)
router.get("/", protect, getAllIssues);

// Get issues for logged-in user
router.get("/my", protect, getUserIssues);

module.exports = router;
