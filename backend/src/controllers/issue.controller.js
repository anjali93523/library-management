const Issue = require("../models/issue.model");
const Book = require("../models/book.model");
const User = require("../models/user.model");

// Issue a book
exports.createIssue = async (req, res) => {
  try {
    const { book: bookId } = req.body;
    const userId = req.user.id;

    const book = await Book.findById(bookId);
    if (!book) return res.status(404).json({ message: "Book not found" });

    if (book.availableCopies < 1)
      return res.status(400).json({ message: "No copies available" });

    // Reduce available copies
    book.availableCopies -= 1;
    await book.save();

    // Create issue record
    const issue = await Issue.create({
      book: bookId,
      user: userId,
      issueDate: new Date(),
      status: "issued",
    });

    res.status(201).json({ message: "Book issued successfully", issue });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Return a book
exports.returnBook = async (req, res) => {
  try {
    const issue = await Issue.findById(req.params.id);
    if (!issue) return res.status(404).json({ message: "Issue not found" });

    if (issue.status === "returned")
      return res.status(400).json({ message: "Book already returned" });

    // Update issue record
    issue.returnDate = new Date();
    issue.status = "returned";
    await issue.save();

    // Increase book copies
    const book = await Book.findById(issue.book);
    book.availableCopies += 1;
    await book.save();

    res.json({ message: "Book returned successfully", issue });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Get all issues
exports.getAllIssues = async (req, res) => {
  try {
    const issues = await Issue.find()
      .populate("book", "title author isbn")
      .populate("user", "name email role");
    res.json(issues);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Get issues by user
exports.getUserIssues = async (req, res) => {
  try {
    const userId = req.user.id;

    const issues = await Issue.find({ user: userId })
      .populate("book", "title author isbn")
      .populate("user", "name email");

    res.json(issues);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
