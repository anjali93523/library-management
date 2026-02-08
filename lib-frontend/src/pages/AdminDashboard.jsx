import React, { useEffect, useState } from "react";
import {
  Users,
  BookOpen,
  Activity,
  TrendingUp,
  Calendar,
  BookCheck,
  Download,
  BarChart3,
  Clock,
  AlertCircle,
  CheckCircle,
  XCircle,
  BookX,
  FileText,
  Printer,
  Filter,
} from "lucide-react";

import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Legend,
  Tooltip,
} from "recharts";

// GenerateReport Component (embedded)
const GenerateReport = ({ stats, onClose }) => {
  const [loading, setLoading] = useState(false);
  const [reportType, setReportType] = useState("summary");
  const [dateRange, setDateRange] = useState({ start: "", end: "" });
  const [showReport, setShowReport] = useState(true);

  const API_BASE = "http://localhost:5005";
  const token = localStorage.getItem("token");

  const generateReport = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/reports/${reportType}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ dateRange }),
      });

      if (res.ok) {
        const blob = await res.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `library-report-${reportType}-${new Date().toISOString().split('T')[0]}.pdf`;
        a.click();
        window.URL.revokeObjectURL(url);
      }
    } catch (e) {
      console.error("Report generation failed:", e);
    } finally {
      setLoading(false);
    }
  };

  const reportTypes = [
    { id: "summary", title: "Library Summary", icon: FileText },
    { id: "issues", title: "Issue Report", icon: Activity },
    { id: "overdue", title: `Overdue Books (${stats.overdueBooks})`, icon: Clock },
    { id: "members", title: "Member Activity", icon: Users },
    { id: "books", title: "Book Inventory", icon: BookOpen },
  ];

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 w-full max-w-4xl max-h-[90vh] rounded-3xl shadow-2xl border border-white/10 overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-emerald-500/20 to-teal-500/20 border-b border-white/10 p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button
                onClick={onClose}
                className="p-2 bg-white/10 hover:bg-white/20 rounded-xl backdrop-blur-sm transition-all"
              >
                <BarChart3 className="w-5 h-5" />
              </button>
              <div>
                <h2 className="text-2xl font-bold bg-gradient-to-r from-white to-slate-200 bg-clip-text text-transparent">
                  Generate Report
                </h2>
                <p className="text-slate-400">Download professional PDF</p>
              </div>
            </div>
            <button
              onClick={generateReport}
              disabled={loading}
              className="px-6 py-3 bg-gradient-to-r from-emerald-500 to-teal-600 rounded-2xl hover:shadow-xl hover:shadow-emerald-500/50 transition-all font-semibold flex items-center gap-2 disabled:opacity-50"
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <Download className="w-4 h-4" />
              )}
              Download PDF
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-8 overflow-y-auto max-h-[calc(90vh-120px)]">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            {/* Report Type Selector */}
            <div className="space-y-3">
              <label className="text-sm font-medium text-slate-300 flex items-center gap-2">
                <Filter className="w-4 h-4" />
                Select Report Type
              </label>
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {reportTypes.map((report) => {
                  const Icon = report.icon;
                  const selected = reportType === report.id;
                  return (
                    <button
                      key={report.id}
                      onClick={() => setReportType(report.id)}
                      className={`w-full p-4 text-left rounded-xl border-2 transition-all group hover:scale-[1.02] ${
                        selected
                          ? "bg-emerald-500/20 border-emerald-400/50 shadow-lg"
                          : "bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/20"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className={`p-2 rounded-lg bg-gradient-to-r from-emerald-500 to-teal-500 shadow-md ${selected ? 'ring-2 ring-emerald-400/30' : ''}`}>
                            <Icon className="w-5 h-5 text-white" />
                          </div>
                          <span className="font-semibold">{report.title}</span>
                        </div>
                        {selected && <CheckCircle className="w-5 h-5 text-emerald-400" />}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Date Range */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-4 flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                Date Range (Optional)
              </label>
              <div className="space-y-3">
                <input
                  type="date"
                  value={dateRange.start}
                  onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
                  className="w-full p-4 bg-white/10 border border-white/20 rounded-xl text-white placeholder-slate-400 focus:border-emerald-400/50 backdrop-blur-sm transition-all"
                />
                <input
                  type="date"
                  value={dateRange.end}
                  onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
                  className="w-full p-4 bg-white/10 border border-white/20 rounded-xl text-white placeholder-slate-400 focus:border-emerald-400/50 backdrop-blur-sm transition-all"
                />
              </div>
            </div>
          </div>

          {/* Preview */}
          <div className="text-center p-8 bg-white/5 rounded-2xl border border-white/10">
            <FileText className="w-16 h-16 mx-auto mb-4 text-emerald-400" />
            <h3 className="text-xl font-bold mb-2">Ready to Generate</h3>
            <p className="text-slate-400 mb-4">
              "{reportTypes.find(r => r.id === reportType)?.title}" Report
            </p>
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-500/20 text-emerald-300 rounded-full border border-emerald-500/30 text-sm">
              📄 PDF • 📊 Charts • Professional Design
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Main AdminDashboard Component
const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalBooks: 0,
    issuedBooks: 0,
    availableBooks: 0,
    overdueBooks: 0,
    totalUsers: 0,
    recentIssues: [],
  });
  const [loading, setLoading] = useState(true);
  const [showReportModal, setShowReportModal] = useState(false);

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

      const contentType = res.headers.get("content-type");

      if (!contentType?.includes("application/json")) {
        const text = await res.text();
        console.error("NON-JSON RESPONSE:", text);
        return null;
      }

      return await res.json();
    } catch (err) {
      console.error("REQUEST FAILED:", err);
      return null;
    }
  };

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const booksData = await fetchJSON(`${API_BASE}/api/books`);
        const issuesData = await fetchJSON(`${API_BASE}/api/issues`);
        const usersData = await fetchJSON(`${API_BASE}/api/users`);

        const books = Array.isArray(booksData) ? booksData : [];
        const issues = Array.isArray(issuesData) ? issuesData : [];
        const users = Array.isArray(usersData) ? usersData : [];

        const totalBooks = books.reduce(
          (sum, b) => sum + (Number(b.copies) || Number(b.quantity) || 0),
          0
        );

        const issuedBooks = issues.filter(i => i.status === 'issued').length;

        const overdueBooks = issues.filter((i) => {
          if (i.status !== 'issued') return false;
          const issueDate = new Date(i.issueDate);
          const daysSince = Math.floor((new Date() - issueDate) / (1000 * 60 * 60 * 24));
          return daysSince > 14;
        }).length;

        const availableBooks = Math.max(totalBooks - issuedBooks, 0);

        setStats({
          totalBooks,
          issuedBooks,
          availableBooks,
          overdueBooks,
          totalUsers: users.length,
          recentIssues: issues.slice(0, 5),
        });
      } catch (e) {
        console.error("Dashboard error:", e);
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  const pieData = [
    { name: "Total Members", value: stats.totalUsers, color: "#10b981" },
    { name: "Total Books", value: stats.totalBooks, color: "#3b82f6" },
    { name: "Issued Books", value: stats.issuedBooks, color: "#a855f7" },
    { name: "Available Books", value: stats.availableBooks, color: "#f59e0b" },
  ];

  const statsCards = [
    {
      title: "Total Books",
      value: stats.totalBooks,
      change: "+12.5%",
      icon: BookOpen,
      color: "from-blue-500 to-blue-600",
    },
    {
      title: "Total Members",
      value: stats.totalUsers,
      change: "+8.2%",
      icon: Users,
      color: "from-emerald-500 to-emerald-600",
    },
    {
      title: "Issued Books",
      value: stats.issuedBooks,
      change: "+3.1%",
      icon: BookCheck,
      color: "from-purple-500 to-purple-600",
    },
    {
      title: "Available Books",
      value: stats.availableBooks,
      change: "+24.7%",
      icon: BookX,
      color: "from-amber-500 to-amber-600",
    },
  ];

  const handleNavigation = (path) => {
    window.location.href = path;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center">
        <div className="animate-spin h-16 w-16 rounded-full border-4 border-blue-400 border-b-transparent shadow-2xl" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white overflow-x-hidden">
      {/* Hero Header */}
      <div className="relative pt-20 pb-12 px-4 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 via-purple-500/10 to-pink-500/10 blur-3xl -z-10" />
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
            <div>
              <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-white to-slate-200 bg-clip-text text-transparent mb-2">
                Admin Dashboard
              </h1>
              <p className="text-xl text-slate-300">Library Management Overview</p>
            </div>
            <div className="flex gap-3">
              <button className="px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl hover:shadow-lg hover:shadow-blue-500/50 transition-all font-medium">
                Generate Report
              </button>
              <button className="px-6 py-3 bg-white/10 hover:bg-white/20 border border-white/20 rounded-xl backdrop-blur-sm transition-all font-medium flex items-center gap-2">
                <Download className="w-4 h-4" />
                Export Data
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 pb-12 space-y-8">
        {/* Stats Cards */}
        <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-3xl p-8 shadow-2xl hover:shadow-3xl transition-all duration-500">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {statsCards.map((stat, index) => {
              const Icon = stat.icon;
              return (
                <div
                  key={index}
                  className="group backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-6 hover:bg-white/20 hover:border-white/30 transition-all duration-300 shadow-xl hover:shadow-2xl hover:scale-[1.02]"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div
                      className={`p-3 rounded-xl bg-gradient-to-r ${stat.color} shadow-lg group-hover:shadow-2xl transition-all`}
                    >
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                    <div className="flex items-center gap-1 text-xs font-medium text-slate-400">
                      <TrendingUp
                        className={`w-3 h-3 ${
                          stat.change.startsWith("+")
                            ? "text-emerald-400"
                            : "text-rose-400"
                        }`}
                      />
                      <span>{stat.change}</span>
                    </div>
                  </div>
                  <div>
                    <p className="text-3xl font-bold text-white mb-1">
                      {stat.value}
                    </p>
                    <p className="text-sm text-slate-400 uppercase tracking-wide">
                      {stat.title}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Pie Chart - SHOWS NUMBERS NOT PERCENTAGES */}
          <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-3xl p-8 shadow-2xl hover:shadow-3xl transition-all duration-500">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-2xl font-bold bg-gradient-to-r from-white to-slate-200 bg-clip-text text-transparent">
                Library Statistics
              </h3>
            </div>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, value }) => `${name}: ${value}`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "rgba(15, 23, 42, 0.9)",
                      border: "1px solid rgba(255, 255, 255, 0.1)",
                      borderRadius: "12px",
                      color: "#fff",
                    }}
                  />
                  <Legend wrapperStyle={{ color: "#fff" }} iconType="circle" />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-3xl p-8 shadow-2xl hover:shadow-3xl transition-all duration-500 space-y-4">
            <h3 className="text-2xl font-bold bg-gradient-to-r from-white to-slate-200 bg-clip-text text-transparent">
              Quick Actions
            </h3>
            <div className="space-y-3">
              <button
                onClick={() => handleNavigation("/users")}
                className="w-full bg-gradient-to-r from-emerald-500 to-teal-600 hover:shadow-lg hover:shadow-emerald-500/50 transition-all p-4 rounded-2xl font-medium text-white shadow-xl hover:scale-[1.02]"
              >
                <Users className="w-5 h-5 inline mr-2" />
                Manage Members
              </button>
              <button
                onClick={() => handleNavigation("/books")}
                className="w-full bg-gradient-to-r from-amber-500 to-orange-600 hover:shadow-lg hover:shadow-amber-500/50 transition-all p-4 rounded-2xl font-medium text-white shadow-xl hover:scale-[1.02]"
              >
                <BookOpen className="w-5 h-5 inline mr-2" />
                Add New Books
              </button>
              <button
                onClick={() => handleNavigation("/issued-books")}
                className="w-full bg-gradient-to-r from-blue-500 to-purple-600 hover:shadow-lg hover:shadow-blue-500/50 transition-all p-4 rounded-2xl font-medium text-white shadow-xl hover:scale-[1.02]"
              >
                <Activity className="w-5 h-5 inline mr-2" />
                View Issued Books
              </button>
              <button
                onClick={() => handleNavigation("/overdue-books")}
                className="w-full bg-gradient-to-r from-rose-500 to-red-600 hover:shadow-lg hover:shadow-rose-500/50 transition-all p-4 rounded-2xl font-medium text-white shadow-xl hover:scale-[1.02]"
              >
                <Clock className="w-5 h-5 inline mr-2" />
                Manage Overdue Books ({stats.overdueBooks})
              </button>
              <button
                onClick={() => handleNavigation("/reports")}
                className="w-full bg-gradient-to-r from-indigo-500 to-violet-600 hover:shadow-lg hover:shadow-indigo-500/50 transition-all p-4 rounded-2xl font-medium text-white shadow-xl hover:scale-[1.02]"
              >
                <BarChart3 className="w-5 h-5 inline mr-2" />
                Generate Reports
              </button>
            </div>
          </div>
        </div>

        {/* Recent Book Issues */}
        <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-3xl p-8 shadow-2xl hover:shadow-3xl transition-all duration-500">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-2xl font-bold bg-gradient-to-r from-white to-slate-200 bg-clip-text text-transparent">
              Recent Book Issues
            </h3>
            <span className="px-3 py-1 bg-emerald-500/20 text-emerald-200 text-sm rounded-full border border-emerald-500/30">
              {stats.issuedBooks} Active
            </span>
          </div>
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {stats.recentIssues.length === 0 ? (
              <div className="text-center py-8 text-slate-400">
                <BookOpen className="w-12 h-12 mx-auto mb-3 opacity-40" />
                <p>No recent issues</p>
              </div>
            ) : (
              stats.recentIssues.map((issue, index) => {
                const issueDate = new Date(issue.issueDate);
                const daysSinceIssue = Math.floor(
                  (new Date() - issueDate) / (1000 * 60 * 60 * 24)
                );
                const isOverdue = daysSinceIssue > 14 && issue.status === 'issued';

                return (
                  <div
                    key={index}
                    className="flex items-center justify-between p-4 bg-white/5 backdrop-blur-sm rounded-xl border border-white/10 hover:bg-white/10 transition-all group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg flex items-center justify-center shadow-lg">
                        <BookOpen className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <p className="font-semibold text-white">
                          {issue?.book?.title || "Unknown Book"}
                        </p>
                        <p className="text-sm text-slate-400">
                          {issue?.user?.name || "Unknown User"}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="text-xs text-slate-500">
                          Issued: {new Date(issue.issueDate).toLocaleDateString()}
                        </p>
                        <p className="text-xs text-slate-500">Days: {daysSinceIssue}</p>
                      </div>
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium ${
                          isOverdue
                            ? "bg-red-500/20 text-red-200 border border-red-500/30"
                            : "bg-emerald-500/20 text-emerald-200 border border-emerald-500/30"
                        }`}
                      >
                        {isOverdue ? "Overdue" : "Active"}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
