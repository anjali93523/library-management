import React, { useEffect, useState } from "react";
import api from "../api";
import { toast } from "react-toastify";
import {
  Eye,
  Pencil,
  Trash2,
  X,
  BookOpen,
  Calendar,
  Hash,
  Package,
  FileText,
  User,
  Tag,
} from "lucide-react";
import { useSearch } from "../context/SearchContext";

const Books = () => {
  const [user, setUser] = useState(null);
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [viewId, setViewId] = useState(null);
  const { query, category, year } = useSearch();

  const [form, setForm] = useState({
    title: "",
    author: "",
    category: "",
    isbn: "",
    quantity: "",
    available: "",
    publishedYear: "",
    description: "",
  });

  // Load user from localStorage on component mount
  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  // Determine if user is admin
  const isAdmin = user?.role === "admin";

  const loadBooks = async () => {
    try {
      setLoading(true);
      const res = await api.get("/books");
      setBooks(res.data);
    } catch (err) {
      toast.error("Failed to load books");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBooks();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);

      if (editingId) {
        await api.put(`/books/${editingId}`, form);
        toast.success("Book updated successfully");
      } else {
        await api.post("/books", form);
        toast.success("Book added successfully");
      }

      setForm({
        title: "",
        author: "",
        category: "",
        isbn: "",
        quantity: "",
        available: "",
        publishedYear: "",
        description: "",
      });
      setEditingId(null);
      loadBooks();
    } catch (err) {
      toast.error("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (book) => {
    setEditingId(book._id);
    setForm({
      title: book.title,
      author: book.author,
      category: book.category,
      isbn: book.isbn,
      quantity: book.quantity || "",
      available: book.available || "",
      publishedYear: book.publishedYear || "",
      description: book.description || "",
    });
  };

  const handleDelete = async (id) => {
    const ok = window.confirm("Are you sure you want to delete this book?");
    if (!ok) return;

    try {
      await api.delete(`/books/${id}`);
      toast.success("Book deleted");
      loadBooks();
    } catch (err) {
      toast.error("Failed to delete book");
    }
  };

  const toggleView = (id) => {
    setViewId(viewId === id ? null : id);
  };

  const viewingBook = books.find((b) => b._id === viewId);

  // COMBINED FILTER LOGIC: Search + Category + Year
  const filteredBooks = books.filter((book) => {
    // Search filter (title or author)
    const normalizedQuery = query.trim().toLowerCase();
    const matchesSearch = normalizedQuery
      ? (book.title?.toLowerCase() || "").includes(normalizedQuery) ||
        (book.author?.toLowerCase() || "").includes(normalizedQuery)
      : true;

    // Category filter
    const matchesCategory = category
      ? book.category?.toLowerCase() === category.toLowerCase()
      : true;

    // Year filter (assuming books have a year field or publishedYear)
    const matchesYear = year
      ? book.year === year || book.publishedYear === year
      : true;

    return matchesSearch && matchesCategory && matchesYear;
  });

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 text-white overflow-x-hidden">
      {/* Hero Banner */}
      <div className="relative pt-20 pb-7 px-4 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 via-purple-500/10 to-pink-500/10 blur-3xl -z-10" />
        <div className="max-w-5xl mx-auto text-center">
          <h1 className="text-5xl md:text-6xl font-bold mb-3 leading-tight">
            <span className="block bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              Books Library
            </span>
          </h1>
          <p className="text-xl md:text-2xl text-slate-300 max-w-2xl mx-auto mb-3 leading-relaxed">
            Discover, manage, and explore an endless universe of books
          </p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8 space-y-8">
        {/* Add/Edit Form - Glass Card - ONLY FOR ADMIN */}
        {isAdmin && (
          <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-3xl p-8 shadow-2xl hover:shadow-3xl transition-all duration-500">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-3xl font-bold bg-gradient-to-r from-white to-slate-200 bg-clip-text text-transparent flex items-center gap-3">
                <BookOpen className="w-8 h-8 text-blue-400" />
                {editingId ? "Edit Book" : "Add New Book"}
              </h2>
              {editingId && (
                <button
                  onClick={() => {
                    setEditingId(null);
                    setForm({
                      title: "",
                      author: "",
                      category: "",
                      isbn: "",
                      quantity: "",
                      available: "",
                      publishedYear: "",
                      description: "",
                    });
                  }}
                  className="px-4 py-2 bg-white/10 hover:bg-white/20 border border-white/20 rounded-xl backdrop-blur-sm transition-all text-sm font-medium flex items-center gap-2"
                >
                  <X className="w-4 h-4" />
                  Cancel Edit
                </button>
              )}
            </div>

            {/* Spinner */}
            {loading && (
              <div className="flex justify-center mb-6">
                <div className="animate-spin h-10 w-10 rounded-full border-3 border-blue-400 border-b-transparent shadow-lg" />
              </div>
            )}

            <div className="space-y-6">
              {/* Title - Full Width */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-300 flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-blue-400" />
                  Book Title *
                </label>
                <input
                  className="w-full h-14 px-4 rounded-2xl bg-white/5 backdrop-blur-sm border border-white/20 hover:border-white/30 focus:border-blue-400/50 focus:outline-none transition-all text-white placeholder-slate-400 shadow-lg"
                  placeholder="Enter book title"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  required
                />
              </div>

              {/* Author and Category */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-300 flex items-center gap-2">
                    <User className="w-4 h-4 text-purple-400" />
                    Author *
                  </label>
                  <input
                    className="w-full h-14 px-4 rounded-2xl bg-white/5 backdrop-blur-sm border border-white/20 hover:border-white/30 focus:border-purple-400/50 focus:outline-none transition-all text-white placeholder-slate-400 shadow-lg"
                    placeholder="Author name"
                    value={form.author}
                    onChange={(e) =>
                      setForm({ ...form, author: e.target.value })
                    }
                    required
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-300 flex items-center gap-2">
                    <Tag className="w-4 h-4 text-pink-400" />
                    Category
                  </label>
                  <input
                    className="w-full h-14 px-4 rounded-2xl bg-white/5 backdrop-blur-sm border border-white/20 hover:border-white/30 focus:border-pink-400/50 focus:outline-none transition-all text-white placeholder-slate-400 shadow-lg"
                    placeholder="Fiction, Sci-Fi, etc."
                    value={form.category}
                    onChange={(e) =>
                      setForm({ ...form, category: e.target.value })
                    }
                  />
                </div>
              </div>

              {/* ISBN and Published Year */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-300 flex items-center gap-2">
                    <Hash className="w-4 h-4 text-teal-400" />
                    ISBN
                  </label>
                  <input
                    className="w-full h-14 px-4 rounded-2xl bg-white/5 backdrop-blur-sm border border-white/20 hover:border-white/30 focus:border-teal-400/50 focus:outline-none transition-all text-white placeholder-slate-400 shadow-lg"
                    placeholder="978-3-16-148410-0"
                    value={form.isbn}
                    onChange={(e) => setForm({ ...form, isbn: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-300 flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-orange-400" />
                    Published Year
                  </label>
                  <input
                    type="number"
                    className="w-full h-14 px-4 rounded-2xl bg-white/5 backdrop-blur-sm border border-white/20 hover:border-white/30 focus:border-orange-400/50 focus:outline-none transition-all text-white placeholder-slate-400 shadow-lg"
                    placeholder="2024"
                    min="1000"
                    max="2100"
                    value={form.publishedYear}
                    onChange={(e) =>
                      setForm({ ...form, publishedYear: e.target.value })
                    }
                  />
                </div>
              </div>

              {/* Quantity and Available */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-300 flex items-center gap-2">
                    <Package className="w-4 h-4 text-emerald-400" />
                    Total Quantity *
                  </label>
                  <input
                    type="number"
                    className="w-full h-14 px-4 rounded-2xl bg-white/5 backdrop-blur-sm border border-white/20 hover:border-white/30 focus:border-emerald-400/50 focus:outline-none transition-all text-white placeholder-slate-400 shadow-lg"
                    placeholder="10"
                    min="0"
                    value={form.quantity}
                    onChange={(e) => {
                      const quantity = e.target.value;
                      setForm({
                        ...form,
                        quantity,
                        // Auto-set available if not manually changed
                        available:
                          form.available === "" ? quantity : form.available,
                      });
                    }}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-300 flex items-center gap-2">
                    <Package className="w-4 h-4 text-green-400" />
                    Available Copies *
                  </label>
                  <input
                    type="number"
                    className="w-full h-14 px-4 rounded-2xl bg-white/5 backdrop-blur-sm border border-white/20 hover:border-white/30 focus:border-green-400/50 focus:outline-none transition-all text-white placeholder-slate-400 shadow-lg"
                    placeholder="10"
                    min="0"
                    max={form.quantity || undefined}
                    value={form.available}
                    onChange={(e) =>
                      setForm({ ...form, available: e.target.value })
                    }
                    required
                  />
                  {form.quantity &&
                    form.available &&
                    parseInt(form.available) > parseInt(form.quantity) && (
                      <p className="text-xs text-red-400 flex items-center gap-1">
                        Available cannot exceed total quantity
                      </p>
                    )}
                </div>
              </div>

              {/* Description - Full Width */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-300 flex items-center gap-2">
                  <FileText className="w-4 h-4 text-indigo-400" />
                  Description
                </label>
                <textarea
                  className="w-full px-4 py-3 rounded-2xl bg-white/5 backdrop-blur-sm border border-white/20 hover:border-white/30 focus:border-indigo-400/50 focus:outline-none transition-all text-white placeholder-slate-400 shadow-lg resize-none"
                  placeholder="Enter book description..."
                  rows="4"
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                />
                <p className="text-xs text-slate-500">
                  {form.description.length} characters
                </p>
              </div>

              {/* Submit Button */}
              <div className="pt-4">
                <button
                  onClick={handleSubmit}
                  disabled={
                    loading ||
                    (form.quantity &&
                      form.available &&
                      parseInt(form.available) > parseInt(form.quantity))
                  }
                  className={`w-full h-14 px-8 rounded-2xl font-semibold text-lg flex items-center justify-center transition-all duration-300 shadow-xl ${
                    loading ||
                    (form.quantity &&
                      form.available &&
                      parseInt(form.available) > parseInt(form.quantity))
                      ? "bg-slate-600/50 backdrop-blur-sm cursor-not-allowed"
                      : "bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 hover:shadow-blue-500/25 hover:scale-[1.02] active:scale-[0.98]"
                  }`}
                >
                  {loading ? (
                    <>
                      <div className="animate-spin h-5 w-5 rounded-full border-2 border-white border-b-transparent mr-2" />
                      Saving...
                    </>
                  ) : editingId ? (
                    "Update Book"
                  ) : (
                    "Add Book"
                  )}
                </button>
              </div>
            </div>

            {/* Helper Text */}
            <div className="mt-6 p-4 bg-blue-500/10 border border-blue-500/20 rounded-xl">
              <p className="text-xs text-slate-400">
                <span className="text-blue-400 font-semibold">Tip:</span> Fields
                marked with * are required. Available copies will auto-populate
                with the quantity value but can be adjusted manually.
              </p>
            </div>
          </div>
        )}

        {/* Books Table - Glass Card */}
        <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-3xl p-8 shadow-2xl hover:shadow-3xl transition-all duration-500">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-2xl font-bold bg-gradient-to-r from-white to-slate-200 bg-clip-text text-transparent">
              Book Library
            </h3>
            {(query || category || year) && (
              <div className="text-sm text-slate-400">
                Showing {filteredBooks.length} of {books.length} books
              </div>
            )}
          </div>

          <div className="overflow-x-auto rounded-2xl border border-white/10">
            <table className="w-full">
              <thead>
                <tr className="bg-white/5 backdrop-blur-sm sticky top-0 z-10">
                  <th className="px-6 py-4 text-left text-sm font-bold text-slate-200 uppercase tracking-wider border-b border-white/10">
                    Title
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-bold text-slate-200 uppercase tracking-wider border-b border-white/10">
                    Author
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-bold text-slate-200 uppercase tracking-wider border-b border-white/10">
                    Category
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-bold text-slate-200 uppercase tracking-wider border-b border-white/10">
                    ISBN
                  </th>
                  <th className="px-6 py-4 text-center text-sm font-bold text-slate-200 uppercase tracking-wider border-b border-white/10">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredBooks.length === 0 ? (
                  <tr>
                    <td
                      colSpan="5"
                      className="px-6 py-12 text-center text-slate-400"
                    >
                      {query || category || year
                        ? "No books match your filters"
                        : "No books available"}
                    </td>
                  </tr>
                ) : (
                  filteredBooks.map((book) => (
                    <tr
                      key={book._id}
                      className="hover:bg-white/5 transition-all backdrop-blur-sm border-b border-white/5 last:border-b-0"
                    >
                      <td className="px-6 py-5 font-medium text-white">
                        {book.title}
                      </td>
                      <td className="px-6 py-5 text-slate-300">
                        {book.author}
                      </td>
                      <td className="px-6 py-5">
                        <span className="px-3 py-1 bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-full text-sm text-blue-200 border border-blue-500/30">
                          {book.category || "—"}
                        </span>
                      </td>
                      <td className="px-6 py-5 text-slate-400 font-mono text-sm">
                        {book.isbn || "—"}
                      </td>
                      <td className="px-6 py-5">
                        <div className="flex items-center justify-center gap-2">
                          {/* View - always visible for both admin and student */}
                          <button
                            onClick={() => toggleView(book._id)}
                            className="p-3 rounded-2xl bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/20 hover:border-white/30 transition-all shadow-lg hover:shadow-xl text-blue-300 hover:text-blue-200"
                            title="View Details"
                          >
                            <Eye className="w-5 h-5" />
                          </button>

                          {/* Edit/Delete - ONLY FOR ADMIN */}
                          {isAdmin && (
                            <>
                              <button
                                onClick={() => handleEdit(book)}
                                className="p-3 rounded-2xl bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/20 hover:border-white/30 transition-all shadow-lg hover:shadow-xl text-purple-300 hover:text-purple-200"
                                title="Edit Book"
                              >
                                <Pencil className="w-5 h-5" />
                              </button>
                              <button
                                onClick={() => handleDelete(book._id)}
                                className="p-3 rounded-2xl bg-white/10 hover:bg-red-500/20 backdrop-blur-sm border border-white/20 hover:border-red-500/30 transition-all shadow-lg hover:shadow-xl text-red-300 hover:text-red-200"
                                title="Delete Book"
                              >
                                <Trash2 className="w-5 h-5" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* View Modal - Enhanced Glass */}
        {viewingBook && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center p-4 z-50">
            <div className="backdrop-blur-2xl bg-white/10 border border-white/20 rounded-3xl shadow-2xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
              {/* Modal Header */}
              <div className="sticky top-0 bg-white/20 backdrop-blur-xl border-b border-white/20 p-8 rounded-t-3xl">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-3xl font-bold bg-gradient-to-r from-white to-slate-200 bg-clip-text text-transparent">
                      <BookOpen className="w-12 h-12 inline mr-4" />
                      {viewingBook.title}
                    </h3>
                    <p className="text-slate-400 mt-2">{viewingBook.author}</p>
                  </div>
                  <button
                    onClick={() => setViewId(null)}
                    className="p-3 rounded-2xl bg-white/20 hover:bg-white/30 backdrop-blur-sm border border-white/30 hover:border-white/40 transition-all shadow-lg hover:shadow-xl"
                  >
                    <X className="w-6 h-6" />
                  </button>
                </div>
              </div>

              {/* Modal Content */}
              <div className="p-8 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-3">
                    <label className="text-xs font-semibold text-slate-400 uppercase tracking-wide">
                      Category
                    </label>
                    <p className="text-xl font-bold text-white">
                      {viewingBook.category || "—"}
                    </p>
                  </div>
                  <div className="space-y-3">
                    <label className="text-xs font-semibold text-slate-400 uppercase tracking-wide">
                      ISBN
                    </label>
                    <p className="text-lg font-mono text-slate-300">
                      {viewingBook.isbn || "—"}
                    </p>
                  </div>
                  <div className="space-y-3">
                    <label className="text-xs font-semibold text-slate-400 uppercase tracking-wide">
                      Published Year
                    </label>
                    <p className="text-xl font-bold text-white">
                      {viewingBook.publishedYear || "—"}
                    </p>
                  </div>
                  <div className="space-y-3">
                    <label className="text-xs font-semibold text-slate-400 uppercase tracking-wide">
                      Total Quantity
                    </label>
                    <p className="text-xl font-bold text-white">
                      {viewingBook.quantity || "—"}
                    </p>
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wide">
                    Availability
                  </label>
                  <div className="flex items-center gap-4">
                    <span
                      className={`inline-flex items-center px-4 py-2 rounded-2xl text-sm font-bold backdrop-blur-sm border shadow-lg ${
                        viewingBook.available > 0
                          ? "bg-green-500/20 text-green-200 border-green-500/40"
                          : "bg-red-500/20 text-red-200 border-red-500/40"
                      }`}
                    >
                      {viewingBook.available > 0
                        ? "✅ Available"
                        : "❌ Not Available"}
                    </span>
                    <span className="text-slate-300">
                      <span className="text-2xl font-bold text-emerald-400">
                        {viewingBook.available || 0}
                      </span>{" "}
                      / {viewingBook.quantity || 0} copies
                    </span>
                  </div>
                </div>

                {viewingBook.description && (
                  <div className="space-y-3">
                    <label className="text-xs font-semibold text-slate-400 uppercase tracking-wide">
                      Description
                    </label>
                    <p className="text-slate-300 leading-relaxed bg-white/5 p-4 rounded-xl border border-white/10">
                      {viewingBook.description}
                    </p>
                  </div>
                )}

                <div className="pt-4">
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wide">
                    Book ID
                  </label>
                  <p className="text-sm text-slate-500 mt-2 font-mono bg-white/5 px-4 py-2 rounded-xl backdrop-blur-sm border border-white/10">
                    {viewingBook._id}
                  </p>
                </div>
              </div>

              {/* Modal Footer - Edit button ONLY FOR ADMIN */}
              <div className="p-8 border-t border-white/20 bg-white/5 backdrop-blur-xl rounded-b-3xl">
                <div className="flex gap-4 justify-end">
                  {isAdmin && (
                    <button
                      onClick={() => {
                        setViewId(null);
                        handleEdit(viewingBook);
                      }}
                      className="px-8 py-4 bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl font-semibold text-white hover:shadow-blue-500/25 hover:shadow-2xl transition-all shadow-xl hover:scale-[1.02] active:scale-[0.98]"
                    >
                      Edit Book
                    </button>
                  )}
                  <button
                    onClick={() => setViewId(null)}
                    className="px-8 py-4 bg-white/20 hover:bg-white/30 backdrop-blur-sm border border-white/30 hover:border-white/40 rounded-2xl font-semibold text-white transition-all shadow-lg hover:shadow-xl"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Books;
