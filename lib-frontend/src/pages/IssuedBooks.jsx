import React, { useEffect, useState } from "react";
import {
  BookOpen,
  Users,
  Clock,
  Calendar,
  CheckCircle,
  XCircle,
  AlertCircle,
  Download,
  ArrowLeft,
  Search,
  Filter,
  Eye,
  Edit,
  Trash2,
} from "lucide-react";

const IssuedBooks = () => {
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [stats, setStats] = useState({
    totalIssued: 0,
    overdue: 0,
    active: 0,
  });

  const API_BASE = "http://localhost:5005";
  const token = localStorage.getItem("token");

  const fetchJSON = async (url) => {
    try {
      const res = await fetch(url, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });
      
      if (!res.ok) {
        console.error(`API Error ${res.status}:`, await res.text());
        return [];
      }
      
      return await res.json();
    } catch (err) {
      console.error("REQUEST FAILED:", err);
      return [];
    }
  };

  useEffect(() => {
    const loadIssues = async () => {
      setLoading(true);
      try {
        console.log("🔄 Loading issues data...");
        
        const issuesData = await fetchJSON(`${API_BASE}/api/issues`);
        console.log("📚 Raw issues data:", issuesData);

        const issues = Array.isArray(issuesData) ? issuesData : [];

        // Check if issues already have populated book/user data
        const hasPopulatedData = issues.length > 0 && 
          issues[0].book && 
          typeof issues[0].book === 'object' &&
          issues[0].user &&
          typeof issues[0].user === 'object';

        console.log("🔍 Data structure check:", {
          hasPopulatedData,
          sampleIssue: issues[0]
        });

        let enrichedIssues;

        if (hasPopulatedData) {
          // Data is already populated by backend
          enrichedIssues = issues.map(issue => {
            const issueDate = new Date(issue.issueDate || issue.createdAt || issue.date);
            const daysSince = Math.floor((new Date() - issueDate) / (1000 * 60 * 60 * 24));
            const isOverdue = daysSince > 14 && (issue.status === 'issued' || issue.status === 'active');

            return {
              ...issue,
              bookTitle: issue.book?.title || 'Unknown Book',
              bookAuthor: issue.book?.author || issue.book?.authors?.[0] || 'Unknown Author',
              userName: issue.user?.name || issue.user?.username || issue.user?.fullName || 'Unknown User',
              userEmail: issue.user?.email || '',
              daysSince: isFinite(daysSince) ? daysSince : 0,
              isOverdue,
            };
          });
        } else {
          // Need to fetch and match separately
          const [booksData, usersData] = await Promise.all([
            fetchJSON(`${API_BASE}/api/books`),
            fetchJSON(`${API_BASE}/api/users`),
          ]);

          console.log("📖 Additional data:", { 
            booksCount: booksData?.length, 
            usersCount: usersData?.length 
          });

          const booksMap = {};
          const usersMap = {};

          booksData?.forEach(book => {
            const id = book._id || book.id;
            booksMap[id] = book;
          });
          
          usersData?.forEach(user => {
            const id = user._id || user.id;
            usersMap[id] = user;
          });

          enrichedIssues = issues.map(issue => {
            // Try multiple possible field names
            const bookId = issue.bookId || issue.book?._id || issue.book?.id || issue.book;
            const userId = issue.userId || issue.user?._id || issue.user?.id || issue.user;
            
            console.log("🔗 Matching IDs:", { issueId: issue._id, bookId, userId });
            
            const book = booksMap[bookId] || {};
            const user = usersMap[userId] || {};
            
            const issueDate = new Date(issue.issueDate || issue.createdAt || issue.date);
            const daysSince = Math.floor((new Date() - issueDate) / (1000 * 60 * 60 * 24));
            const isOverdue = daysSince > 14 && (issue.status === 'issued' || issue.status === 'active');

            return {
              ...issue,
              bookTitle: book.title || book.name || 'Unknown Book',
              bookAuthor: book.author || book.authors?.[0] || 'Unknown Author',
              userName: user.name || user.username || user.fullName || 'Unknown User',
              userEmail: user.email || '',
              daysSince: isFinite(daysSince) ? daysSince : 0,
              isOverdue,
            };
          });
        }

        setIssues(enrichedIssues);

        // Calculate stats
        const issuedCount = enrichedIssues.filter(i => i.status === 'issued' || i.status === 'active').length;
        const overdueCount = enrichedIssues.filter(i => i.isOverdue).length;
        const activeCount = issuedCount;

        setStats({
          totalIssued: enrichedIssues.length,
          overdue: overdueCount,
          active: activeCount,
        });

        console.log("✅ Loaded:", enrichedIssues.length, "issues");
      } catch (e) {
        console.error("❌ Load issues error:", e);
      } finally {
        setLoading(false);
      }
    };

    loadIssues();
  }, []);

  const filteredIssues = issues.filter(issue => {
    const matchesSearch = 
      issue.bookTitle?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      issue.userName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      issue._id?.includes(searchTerm);

    const matchesStatus = filterStatus === 'all' || issue.status === filterStatus;

    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status, isOverdue) => {
    const baseClasses = "px-3 py-1 rounded-full text-xs font-semibold";
    if (isOverdue) {
      return `${baseClasses} bg-red-500/20 text-red-200 border-2 border-red-500/40 shadow-md shadow-red-500/20`;
    }
    switch (status?.toLowerCase()) {
      case 'issued':
      case 'active':
        return `${baseClasses} bg-emerald-500/20 text-emerald-200 border-2 border-emerald-500/40 shadow-md shadow-emerald-500/20`;
      case 'returned':
        return `${baseClasses} bg-slate-500/20 text-slate-200 border-2 border-slate-500/40`;
      case 'overdue':
        return `${baseClasses} bg-orange-500/20 text-orange-200 border-2 border-orange-500/40 shadow-md shadow-orange-500/20`;
      default:
        return `${baseClasses} bg-gray-500/20 text-gray-200 border-2 border-gray-500/40`;
    }
  };

  const handleReturn = async (issueId) => {
    if (!confirm('Mark this book as returned?')) return;

    try {
      console.log('🔄 Returning book:', issueId);
      
      // Try common return endpoints
      const endpoints = [
        `${API_BASE}/api/issues/${issueId}/return`,
        `${API_BASE}/api/issues/${issueId}/return-book`,
        `${API_BASE}/api/issues/return/${issueId}`,
      ];

      let success = false;
      
      for (const endpoint of endpoints) {
        try {
          const res = await fetch(endpoint, {
            method: 'PATCH',
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ status: 'returned' }),
          });
          
          if (res.ok) {
            success = true;
            alert('Book returned successfully!');
            window.location.reload();
            break;
          }
        } catch (err) {
          continue;
        }
      }
      
      if (!success) {
        alert('Failed to return book. Please check the API endpoint.');
      }
    } catch (e) {
      console.error('❌ Return failed:', e);
      alert('Action failed. Check console for details.');
    }
  };

  const handleDelete = async (issueId) => {
    if (!confirm('Are you sure you want to delete this issue record? This cannot be undone.')) return;

    try {
      console.log('🗑️ Deleting issue:', issueId);
      
      const res = await fetch(`${API_BASE}/api/issues/${issueId}`, {
        method: 'DELETE',
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });
      
      if (res.ok) {
        alert('Issue record deleted successfully!');
        setIssues(issues.filter(i => i._id !== issueId));
      } else {
        const error = await res.text();
        console.error('Delete error:', error);
        alert(`Failed to delete: ${error}`);
      }
    } catch (e) {
      console.error('❌ Delete failed:', e);
      alert('Delete failed. Check console for details.');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center p-8">
        <div className="text-center">
          <div className="animate-spin h-16 w-16 rounded-full border-4 border-blue-400 border-t-transparent mx-auto mb-6 shadow-2xl" />
          <p className="text-xl text-slate-400">Loading issued books...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white overflow-x-hidden">
      {/* Header */}
      <div className="relative pt-20 pb-12 px-4 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 via-purple-500/10 to-orange-500/10 blur-3xl -z-10" />
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
            <div className="flex items-center gap-4">
              <button
                onClick={() => window.history.back()}
                className="p-3 bg-white/10 hover:bg-white/20 rounded-2xl backdrop-blur-sm transition-all shadow-lg hover:shadow-xl"
              >
                <ArrowLeft className="w-6 h-6" />
              </button>
              <div>
                <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-white to-slate-200 bg-clip-text text-transparent mb-2">
                  Issued Books
                </h1>
                <p className="text-xl text-slate-300">
                  Manage {stats.totalIssued} records • <span className="text-red-400 font-semibold">{stats.overdue}</span> overdue
                </p>
              </div>
            </div>
            <div className="flex gap-3">
              <button 
                className="px-6 py-3 bg-gradient-to-r from-emerald-500 to-teal-600 hover:shadow-lg hover:shadow-emerald-500/50 rounded-2xl backdrop-blur-sm transition-all font-medium flex items-center gap-2 shadow-xl"
                onClick={() => {
                  const headers = "ID,Book Title,Author,Member,Email,Issue Date,Days,Status";
                  const rows = filteredIssues.map(i => 
                    `"${i._id}","${i.bookTitle}","${i.bookAuthor}","${i.userName}","${i.userEmail}","${new Date(i.issueDate).toLocaleDateString()}","${i.daysSince}","${i.status}"`
                  );
                  const csvContent = "data:text/csv;charset=utf-8," + headers + "\n" + rows.join("\n");
                  const encodedUri = encodeURI(csvContent);
                  const link = document.createElement("a");
                  link.setAttribute("href", encodedUri);
                  link.setAttribute("download", `issued-books-${new Date().toISOString().split('T')[0]}.csv`);
                  document.body.appendChild(link);
                  link.click();
                  link.remove();
                }}
              >
                <Download className="w-4 h-4" />
                Export CSV
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 pb-12 space-y-8">
        {/* Stats Cards */}
        <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-3xl p-8 shadow-2xl">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center p-8 bg-gradient-to-br from-emerald-500/10 to-teal-500/10 rounded-2xl border border-emerald-500/20">
              <BookOpen className="w-12 h-12 mx-auto mb-4 text-emerald-400" />
              <p className="text-3xl font-bold text-white mb-1">{stats.active}</p>
              <p className="text-slate-400 uppercase tracking-wide text-sm">Active</p>
            </div>
            <div className="text-center p-8 bg-gradient-to-br from-red-500/10 to-orange-500/10 rounded-2xl border border-red-500/20">
              <AlertCircle className="w-12 h-12 mx-auto mb-4 text-red-400" />
              <p className="text-3xl font-bold text-white mb-1">{stats.overdue}</p>
              <p className="text-slate-400 uppercase tracking-wide text-sm">Overdue</p>
            </div>
            <div className="text-center p-8 bg-gradient-to-br from-slate-500/10 to-gray-500/10 rounded-2xl border border-slate-500/20">
              <Users className="w-12 h-12 mx-auto mb-4 text-slate-400" />
              <p className="text-3xl font-bold text-white mb-1">{stats.totalIssued}</p>
              <p className="text-slate-400 uppercase tracking-wide text-sm">Total Records</p>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-3xl p-6 shadow-2xl">
          <div className="flex flex-col lg:flex-row gap-4 items-center justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                type="text"
                placeholder="Search by book, user, or ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-4 bg-white/10 border border-white/20 rounded-2xl text-white placeholder-slate-400 focus:outline-none focus:border-emerald-400/50 backdrop-blur-sm transition-all"
              />
            </div>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-6 py-4 bg-white/10 border border-white/20 rounded-2xl text-white focus:outline-none focus:border-emerald-400/50 backdrop-blur-sm transition-all"
            >
              <option value="all">All Status</option>
              <option value="issued">Issued</option>
              <option value="returned">Returned</option>
              <option value="overdue">Overdue</option>
            </select>
          </div>
        </div>

        {/* Issues Table */}
        <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-3xl shadow-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-white/5 sticky top-0">
                <tr>
                  <th className="p-6 text-left text-sm font-semibold text-slate-300 uppercase tracking-wide w-12">ID</th>
                  <th className="p-6 text-left text-sm font-semibold text-slate-300 uppercase tracking-wide">Book</th>
                  <th className="p-6 text-left text-sm font-semibold text-slate-300 uppercase tracking-wide">Member</th>
                  <th className="p-6 text-left text-sm font-semibold text-slate-300 uppercase tracking-wide">Issued</th>
                  <th className="p-6 text-left text-sm font-semibold text-slate-300 uppercase tracking-wide">Days</th>
                  <th className="p-6 text-left text-sm font-semibold text-slate-300 uppercase tracking-wide">Status</th>
                  <th className="p-6 text-right text-sm font-semibold text-slate-300 uppercase tracking-wide w-32">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {filteredIssues.map((issue) => (
                  <tr key={issue._id} className="hover:bg-white/5 transition-all border-b border-white/5">
                    <td className="p-6 font-mono text-sm text-slate-400">#{issue._id?.slice(-8)}</td>
                    <td className="p-6">
                      <div>
                        <p className="font-semibold text-white">{issue.bookTitle}</p>
                        <p className="text-sm text-slate-400">{issue.bookAuthor}</p>
                      </div>
                    </td>
                    <td className="p-6">
                      <p className="font-semibold text-white">{issue.userName}</p>
                      <p className="text-sm text-slate-400 truncate max-w-[200px]">{issue.userEmail}</p>
                    </td>
                    <td className="p-6 text-sm text-slate-300">
                      {new Date(issue.issueDate).toLocaleDateString()}
                    </td>
                    <td className="p-6">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                        issue.daysSince > 14 
                          ? 'bg-red-500/20 text-red-200' 
                          : 'bg-emerald-500/20 text-emerald-200'
                      }`}>
                        {issue.daysSince}d
                      </span>
                    </td>
                    <td className="p-6">
                      <span className={getStatusBadge(issue.status, issue.isOverdue)}>
                        {issue.isOverdue ? 'OVERDUE' : issue.status?.toUpperCase()}
                      </span>
                    </td>
                    <td className="p-6">
                      <div className="flex gap-2 justify-end">
                        {(issue.status === 'issued' || issue.status === 'active') && (
                          <button
                            onClick={() => handleReturn(issue._id)}
                            className="p-2 text-emerald-400 hover:text-emerald-300 hover:bg-emerald-500/20 rounded-xl transition-all"
                            title="Mark as Returned"
                          >
                            <CheckCircle className="w-4 h-4" />
                          </button>
                        )}
                        <button 
                          onClick={() => handleDelete(issue._id)}
                          className="p-2 text-red-400 hover:text-red-300 hover:bg-red-500/20 rounded-xl transition-all"
                          title="Delete Record"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filteredIssues.length === 0 && (
                  <tr>
                    <td colSpan="7" className="p-16 text-center text-slate-500">
                      <BookOpen className="w-16 h-16 mx-auto mb-4 opacity-40" />
                      <p className="text-xl">No issued books found</p>
                      <p className="text-sm mt-2">Try adjusting your search or filters</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default IssuedBooks;