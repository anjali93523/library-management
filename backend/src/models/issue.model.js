const mongoose = require("mongoose");

const issueSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    book: { type: mongoose.Schema.Types.ObjectId, ref: "Book", required: true },
    issueDate: { type: Date, default: Date.now },
    returnDate: { type: Date },
    status: { type: String, default: "issued" } // issued / returned
  },
  { timestamps: true }
);

module.exports = mongoose.model("Issue", issueSchema);

//- search book by title, author, category, isbn
//table available books
