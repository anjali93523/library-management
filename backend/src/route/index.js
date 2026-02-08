const express = require("express");
const router = express.Router();

const bookRoutes = require("./book.route");
const userRoutes = require("./user.route");
const issueRoutes = require("./issue.route");


// Group all routes here
router.use("/books", bookRoutes);
router.use("/users", userRoutes);
router.use("/issues", issueRoutes);

module.exports = router;
