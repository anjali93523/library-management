import React, { useState, useEffect } from "react";
import {
  Download,
  FileText,
  Calendar,
  Printer,
  Users,
  BookOpen,
  Activity,
  TrendingUp,
  Filter,
  CheckCircle,
  AlertCircle,
  Clock,
  BarChart3,
  ArrowLeft,
} from "lucide-react";

const GenerateReport = () => {
  const [loading, setLoading] = useState(false);
  const [reportType, setReportType] = useState("summary");
  const [dateRange, setDateRange] = useState({
    start: "",
    end: "",
  });
  const [stats, setStats] = useState({
    totalBooks: 0,
    totalUsers: 0,
    totalIssues: 0,
    overdueCount: 0,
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
      return await res.json();
    } catch (err) {
      console.error("REQUEST FAILED:", err);
      return null;
    }
  };

  useEffect(() => {
    const loadStats = async () => {
      try {
        const [booksData, usersData, issuesData] = await Promise.all([
          fetchJSON(`${API_BASE}/api/books`),
          fetchJSON(`${API_BASE}/api/users`),
          fetchJSON(`${API_BASE}/api/issues`),
        ]);

        const books = Array.isArray(booksData) ? booksData : [];
        const users = Array.isArray(usersData) ? usersData : [];
        const issues = Array.isArray(issuesData) ? issuesData : [];

        const totalBooks = books.reduce(
          (sum, b) => sum + (Number(b.copies) || 0),
          0
        );
        const overdueCount = issues.filter(i => 
          i.status === 'issued' && 
          Math.floor((new Date() - new Date(i.issueDate)) / (1000 * 60 * 60 * 24)) > 14
        ).length;

        setStats({
          totalBooks,
          totalUsers: users.length,
          totalIssues: issues.length,
          overdueCount,
        });
      } catch (e) {
        console.error("Stats error:", e);
      }
    };
    loadStats();
  }, []);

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
    {
      id: "summary",
      title: "Library Summary",
      description: "Complete overview of books, members, and activity",
      icon: FileText,
      color: "from-blue-500 to-blue-600",
    },
    {
      id: "issues",
      title: "Issue Report",
      description: "All book issues with dates and status",
      icon: Activity,
      color: "from-purple-500 to-purple-600",
    },
    {
      id: "overdue",
      title: "Overdue Books",
      description: `${stats.overdueCount} overdue books with member details`,
      icon: Clock,
      color: "from-rose-500 to-red-600",
    },
    {
      id: "members",
      title: "Member Activity",
      description: "Usage stats by member",
      icon: Users,
      color: "from-emerald-500 to-teal-600",
    },
    {
      id: "books",
      title: "Book Inventory",
      description: `${stats.totalBooks} total copies with availability`,
      icon: BookOpen,
      color: "from-amber-500 to-orange-600",
    },
    {
      id: "trends",
      title: "Monthly Trends",
      description: "Issue patterns and growth charts",
      icon: TrendingUp,
      color: "from-indigo-500 to-violet-600",
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white overflow-x-hidden">
      {/* Hero Header */}
      <div className="relative pt-20 pb-12 px-4 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/10 via-blue-500/10 to-purple-500/10 blur-3xl -z-10" />
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
            <div className="flex items-center gap-4">
              <button
                onClick={() => window.history.back()}
                className="p-2 bg-white/10 hover:bg-white/20 rounded-xl backdrop-blur-sm transition-all"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div>
                <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-white to-slate-200 bg-clip-text text-transparent mb-2">
                  Generate Reports
                </h1>
                <p className="text-xl text-slate-300">Download professional PDF reports</p>
              </div>
            </div>
            <div className="flex gap-3">
              <button
                onClick={generateReport}
                disabled={loading}
                className="px-8 py-4 bg-gradient-to-r from-emerald-500 to-teal-600 rounded-2xl hover:shadow-2xl hover:shadow-emerald-500/50 transition-all font-semibold text-lg shadow-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                {loading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Download className="w-5 h-5" />
                    Download Report
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 pb-12 space-y-8">
        {/* Quick Stats */}
        <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-3xl p-8 shadow-2xl">
          <h3 className="text-2xl font-bold mb-8 bg-gradient-to-r from-white to-slate-200 bg-clip-text text-transparent">
            Quick Stats
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { label: "Total Books", value: stats.totalBooks, icon: BookOpen, color: "text-blue-400" },
              { label: "Total Members", value: stats.totalUsers, icon: Users, color: "text-emerald-400" },
              { label: "Total Issues", value: stats.totalIssues, icon: Activity, color: "text-purple-400" },
              { label: "Overdue", value: stats.overdueCount, icon: Clock, color: "text-red-400" },
            ].map((stat, i) => (
              <div key={i} className="text-center p-6 bg-white/5 rounded-2xl backdrop-blur-sm border border-white/10">
                <stat.icon className={`w-12 h-12 mx-auto mb-3 opacity-75 ${stat.color}`} />
                <p className="text-3xl font-bold mb-1">{stat.value}</p>
                <p className="text-sm text-slate-400 uppercase tracking-wide">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Report Type Selection */}
        <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-3xl p-8 shadow-2xl">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-2xl font-bold bg-gradient-to-r from-white to-slate-200 bg-clip-text text-transparent">
              Select Report Type
            </h3>
            <div className="flex items-center gap-2 px-4 py-2 bg-white/10 rounded-xl">
              <Filter className="w-4 h-4 text-slate-400" />
              <span className="text-sm text-slate-300">Filter by date range</span>
            </div>
          </div>

          {/* Date Range Picker */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12 p-6 bg-white/5 rounded-2xl border border-white/10">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Start Date</label>
              <input
                type="date"
                value={dateRange.start}
                onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
                className="w-full p-4 bg-white/10 border border-white/20 rounded-xl text-white placeholder-slate-400 focus:outline-none focus:border-emerald-400/50 backdrop-blur-sm transition-all"
                placeholder="Select start date"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">End Date</label>
              <input
                type="date"
                value={dateRange.end}
                onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
                className="w-full p-4 bg-white/10 border border-white/20 rounded-xl text-white placeholder-slate-400 focus:outline-none focus:border-emerald-400/50 backdrop-blur-sm transition-all"
                placeholder="Select end date"
              />
            </div>
            <div className="flex items-end">
              <button
                onClick={() => setDateRange({ start: "", end: "" })}
                className="w-full p-4 bg-slate-700/50 hover:bg-slate-600/50 border border-slate-500/30 rounded-xl text-slate-300 hover:text-white transition-all backdrop-blur-sm"
              >
                Clear Dates
              </button>
            </div>
          </div>

          {/* Report Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {reportTypes.map((report) => {
              const Icon = report.icon;
              const selected = reportType === report.id;
              return (
                <div
                  key={report.id}
                  onClick={() => setReportType(report.id)}
                  className={`group backdrop-blur-xl p-8 rounded-2xl border-2 transition-all duration-300 cursor-pointer shadow-xl hover:shadow-2xl hover:scale-[1.02] hover:border-white/50 ${
                    selected
                      ? "bg-gradient-to-br from-emerald-500/20 border-emerald-400/50 bg-emerald-500/10"
                      : "bg-white/5 border-white/10 hover:bg-white/10"
                  }`}
                >
                  <div className="flex items-start justify-between mb-6">
                    <div
                      className={`p-4 rounded-2xl bg-gradient-to-r ${report.color} shadow-lg group-hover:shadow-2xl transition-all`}
                    >
                      <Icon className="w-7 h-7 text-white" />
                    </div>
                    {selected && (
                      <CheckCircle className="w-6 h-6 text-emerald-400" />
                    )}
                  </div>
                  <div>
                    <h4 className="text-2xl font-bold text-white mb-3 group-hover:text-emerald-300 transition-colors">
                      {report.title}
                    </h4>
                    <p className="text-slate-400 leading-relaxed mb-6">{report.description}</p>
                    <div className="flex items-center gap-2 text-sm font-medium text-emerald-400 opacity-0 group-hover:opacity-100 transition-all">
                      Select Report <TrendingUp className="w-4 h-4" />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Preview Section */}
        <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-3xl p-8 shadow-2xl text-center">
          <div className="max-w-md mx-auto">
            <FileText className="w-20 h-20 mx-auto mb-6 text-slate-500 opacity-50" />
            <h3 className="text-2xl font-bold mb-4">Report Preview</h3>
            <p className="text-slate-400 mb-8">
              "{reportTypes.find(r => r.id === reportType)?.title || 'Select a report'}"
              <br />
              <span className="text-emerald-400 font-medium">
                Ready to download as PDF
              </span>
            </p>
            <div className="inline-flex items-center gap-2 px-6 py-3 bg-emerald-500/20 text-emerald-200 rounded-full border border-emerald-500/30 text-sm">
              📄 PDF Format • 📊 Charts Included • 📈 Professional Design
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GenerateReport;
