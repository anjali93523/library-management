import React, { useEffect, useState } from "react";
import api from "../api";
import { toast } from "react-toastify";
import { BookOpen, Search, X, Eye } from "lucide-react";

const Home = () => {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [viewId, setViewId] = useState(null);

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

  const toggleView = (id) => {
    setViewId(viewId === id ? null : id);
  };

  const viewingBook = books.find((b) => b._id === viewId);

  // Get unique categories
  const categories = ["All", ...new Set(books.map((b) => b.category).filter(Boolean))];

  // FILTER LOGIC
  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredBooks = books.filter((book) => {
    const matchesSearch = normalizedQuery
      ? (book.title?.toLowerCase() || "").includes(normalizedQuery) ||
        (book.author?.toLowerCase() || "").includes(normalizedQuery)
      : true;

    const matchesCategory =
      selectedCategory && selectedCategory !== "All"
        ? book.category === selectedCategory
        : true;

    return matchesSearch && matchesCategory;
  });

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 text-white overflow-x-hidden">
      {/* Hero Banner */}
      <div className="relative pt-20 pb-12 px-4 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 via-purple-500/10 to-pink-500/10 blur-3xl -z-10" />
        <div className="max-w-5xl mx-auto text-center">
          <h1 className="text-5xl md:text-6xl font-bold mb-4 leading-tight">
            <span className="block bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              Explore Our Collection
            </span>
          </h1>
          <p className="text-xl md:text-2xl text-slate-300 max-w-2xl mx-auto mb-8 leading-relaxed">
            Discover your next favorite book from our vast library
          </p>

          {/* Search Bar */}
          <div className="max-w-3xl mx-auto">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search books by title or author..."
                className="w-full pl-12 pr-4 py-4 text-lg bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl focus:outline-none focus:ring-2 focus:ring-purple-400/50 focus:border-transparent transition-all text-white placeholder-slate-400 shadow-2xl"
              />
            </div>

            {/* Category Filter Pills */}
            <div className="flex flex-wrap gap-2 justify-center mt-6">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat === "All" ? "" : cat)}
                  className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                    (cat === "All" && !selectedCategory) || selectedCategory === cat
                      ? "bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg"
                      : "bg-white/10 text-slate-300 hover:bg-white/20"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Books Grid */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-slate-200">
            {searchQuery || selectedCategory
              ? `Found ${filteredBooks.length} book${filteredBooks.length !== 1 ? "s" : ""}`
              : "All Books"}
          </h2>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <div className="animate-spin h-12 w-12 rounded-full border-4 border-purple-400 border-b-transparent shadow-lg" />
          </div>
        ) : filteredBooks.length === 0 ? (
          <div className="text-center py-20">
            <BookOpen className="w-16 h-16 text-slate-600 mx-auto mb-4" />
            <p className="text-xl text-slate-400">
              {searchQuery || selectedCategory
                ? "No books match your search"
                : "No books available"}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredBooks.map((book) => (
              <div
                key={book._id}
                className="group backdrop-blur-xl bg-white/5 border border-white/10 rounded-3xl p-6 shadow-xl hover:shadow-2xl hover:bg-white/10 transition-all duration-300 hover:scale-[1.02] cursor-pointer"
                onClick={() => toggleView(book._id)}
              >
                {/* Book Icon/Cover */}
                <div className="w-full h-48 bg-gradient-to-br from-blue-500/20 via-purple-500/20 to-pink-500/20 rounded-2xl flex items-center justify-center mb-4 group-hover:shadow-lg transition-all">
                  <BookOpen className="w-16 h-16 text-purple-300 group-hover:scale-110 transition-transform" />
                </div>

                {/* Book Info */}
                <div className="space-y-2">
                  <h3 className="text-lg font-bold text-white line-clamp-2 group-hover:text-purple-300 transition-colors">
                    {book.title}
                  </h3>
                  <p className="text-sm text-slate-400">{book.author}</p>

                  {/* Category Badge */}
                  {book.category && (
                    <span className="inline-block px-3 py-1 bg-gradient-to-r from-blue-500/20 to-purple-500/20 text-blue-200 text-xs rounded-full border border-blue-500/30">
                      {book.category}
                    </span>
                  )}

                  {/* Availability Status */}
                  <div className="pt-2">
                    <span
                      className={`inline-flex items-center text-xs font-semibold ${
                        book.available ? "text-green-300" : "text-red-300"
                      }`}
                    >
                      <span
                        className={`w-2 h-2 rounded-full mr-2 ${
                          book.available ? "bg-green-400" : "bg-red-400"
                        }`}
                      />
                      {book.available ? "Available" : "Not Available"}
                    </span>
                  </div>
                </div>

                {/* View Details Button */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleView(book._id);
                  }}
                  className="w-full mt-4 px-4 py-2 bg-white/10 hover:bg-white/20 border border-white/20 rounded-xl text-sm font-medium text-white transition-all flex items-center justify-center gap-2 group-hover:border-purple-400/50"
                >
                  <Eye className="w-4 h-4" />
                  View Details
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* View Modal - Book Details */}
      {viewingBook && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center p-4 z-50">
          <div className="backdrop-blur-2xl bg-white/10 border border-white/20 rounded-3xl shadow-2xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="sticky top-0 bg-white/20 backdrop-blur-xl border-b border-white/20 p-8 rounded-t-3xl">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <h3 className="text-3xl font-bold bg-gradient-to-r from-white to-slate-200 bg-clip-text text-transparent mb-2">
                    {viewingBook.title}
                  </h3>
                  <p className="text-slate-400 text-lg">{viewingBook.author}</p>
                </div>
                <button
                  onClick={() => setViewId(null)}
                  className="p-3 rounded-2xl bg-white/20 hover:bg-white/30 backdrop-blur-sm border border-white/30 hover:border-white/40 transition-all shadow-lg hover:shadow-xl ml-4"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>

            {/* Modal Content */}
            <div className="p-8 space-y-6">
              {/* Book Cover Visual */}
              <div className="w-full h-64 bg-gradient-to-br from-blue-500/20 via-purple-500/20 to-pink-500/20 rounded-2xl flex items-center justify-center shadow-2xl">
                <BookOpen className="w-24 h-24 text-purple-300" />
              </div>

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
              </div>

              <div className="space-y-3">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wide">
                  Availability
                </label>
                <div>
                  <span
                    className={`inline-flex items-center px-4 py-2 rounded-2xl text-sm font-bold backdrop-blur-sm border shadow-lg ${
                      viewingBook.available
                        ? "bg-green-500/20 text-green-200 border-green-500/40"
                        : "bg-red-500/20 text-red-200 border-red-500/40"
                    }`}
                  >
                    {viewingBook.available ? "✅ Available" : "❌ Not Available"}
                  </span>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-8 border-t border-white/20 bg-white/5 backdrop-blur-xl rounded-b-3xl">
              <div className="flex gap-4 justify-end">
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
  );
};

export default Home;