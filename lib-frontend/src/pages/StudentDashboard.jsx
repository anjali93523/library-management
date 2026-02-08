import React, { useEffect, useState } from "react";
import api from "../api";
import { toast } from "react-toastify";
import { 
  BookOpen, 
  Clock, 
  CheckCircle, 
  AlertCircle, 
  Calendar,
  User,
  Mail,
  Phone,
  Award,
  TrendingUp
} from "lucide-react";

const StudentDashboard = () => {
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState({
    booksIssued: 0,
    booksReturned: 0,
    pendingReturns: 0,
    overdueBooks: 0
  });
  const [recentActivity, setRecentActivity] = useState([]);
  const [loading, setLoading] = useState(false);

  // Load user from localStorage on component mount
  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  // Load dashboard data
  useEffect(() => {
    if (user) {
      loadDashboardData();
    }
  }, [user]);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      // Replace with your actual API endpoints
      // const statsRes = await api.get("/student/stats");
      // const activityRes = await api.get("/student/recent-activity");
      // setStats(statsRes.data);
      // setRecentActivity(activityRes.data);

      // Mock data for demonstration
      setStats({
        booksIssued: 12,
        booksReturned: 8,
        pendingReturns: 4,
        overdueBooks: 1
      });

      setRecentActivity([
        {
          id: 1,
          bookTitle: "The Great Gatsby",
          action: "Issued",
          date: "2025-01-03",
          dueDate: "2025-01-17",
          status: "active"
        },
        {
          id: 2,
          bookTitle: "To Kill a Mockingbird",
          action: "Returned",
          date: "2025-01-02",
          status: "completed"
        },
        {
          id: 3,
          bookTitle: "1984",
          action: "Issued",
          date: "2024-12-20",
          dueDate: "2025-01-03",
          status: "overdue"
        },
        {
          id: 4,
          bookTitle: "Pride and Prejudice",
          action: "Returned",
          date: "2024-12-28",
          status: "completed"
        }
      ]);
    } catch (err) {
      toast.error("Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  };

  const StatCard = ({ icon: Icon, title, value, color, bgColor }) => (
    <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-3xl p-6 shadow-2xl hover:shadow-3xl transition-all duration-500 hover:scale-[1.02]">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-semibold text-slate-400 uppercase tracking-wide mb-2">
            {title}
          </p>
          <p className="text-4xl font-bold text-white">{value}</p>
        </div>
        <div className={`p-4 rounded-2xl ${bgColor} backdrop-blur-sm`}>
          <Icon className={`w-8 h-8 ${color}`} />
        </div>
      </div>
    </div>
  );

  const getStatusBadge = (status) => {
    const badges = {
      active: "bg-blue-500/20 text-blue-200 border-blue-500/40",
      completed: "bg-green-500/20 text-green-200 border-green-500/40",
      overdue: "bg-red-500/20 text-red-200 border-red-500/40"
    };
    
    const icons = {
      active: <Clock className="w-4 h-4" />,
      completed: <CheckCircle className="w-4 h-4" />,
      overdue: <AlertCircle className="w-4 h-4" />
    };

    return (
      <span className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-bold backdrop-blur-sm border ${badges[status]}`}>
        {icons[status]}
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 text-white overflow-x-hidden">
      {/* Hero Banner */}
      <div className="relative pt-20 pb-7 px-4 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 via-purple-500/10 to-pink-500/10 blur-3xl -z-10" />
        <div className="max-w-5xl mx-auto text-center">
          <h1 className="text-5xl md:text-6xl font-bold mb-3 leading-tight">
            <span className="block bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              Student Dashboard
            </span>
          </h1>
          <p className="text-xl md:text-2xl text-slate-300 max-w-2xl mx-auto mb-3 leading-relaxed">
            Welcome back, {user?.name || "Student"}! Track your reading journey
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
        {/* Loading Spinner */}
        {loading && (
          <div className="flex justify-center py-12">
            <div className="animate-spin h-16 w-16 rounded-full border-4 border-blue-400 border-b-transparent shadow-lg" />
          </div>
        )}

        {!loading && (
          <>
            {/* Profile Card */}
            <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-3xl p-8 shadow-2xl hover:shadow-3xl transition-all duration-500">
              <div className="flex items-center gap-6">
                <div className="w-24 h-24 rounded-full bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 flex items-center justify-center text-4xl font-bold shadow-xl">
                  {user?.name?.charAt(0).toUpperCase() || "S"}
                </div>
                <div className="flex-1">
                  <h2 className="text-3xl font-bold bg-gradient-to-r from-white to-slate-200 bg-clip-text text-transparent mb-2">
                    {user?.name || "Student Name"}
                  </h2>
                  <div className="flex flex-wrap gap-4 text-slate-300">
                    <div className="flex items-center gap-2">
                      <Mail className="w-4 h-4 text-blue-400" />
                      <span>{user?.email || "student@example.com"}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <User className="w-4 h-4 text-purple-400" />
                      <span className="capitalize">{user?.role || "Student"}</span>
                    </div>
                  </div>
                </div>
                <div className="hidden md:block">
                  <div className="px-6 py-3 bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-2xl border border-blue-500/30">
                    <div className="flex items-center gap-2 text-blue-200">
                      <Award className="w-5 h-5" />
                      <span className="font-semibold">Active Member</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <StatCard
                icon={BookOpen}
                title="Books Issued"
                value={stats.booksIssued}
                color="text-blue-300"
                bgColor="bg-blue-500/20"
              />
              <StatCard
                icon={CheckCircle}
                title="Books Returned"
                value={stats.booksReturned}
                color="text-green-300"
                bgColor="bg-green-500/20"
              />
              <StatCard
                icon={Clock}
                title="Pending Returns"
                value={stats.pendingReturns}
                color="text-purple-300"
                bgColor="bg-purple-500/20"
              />
              <StatCard
                icon={AlertCircle}
                title="Overdue Books"
                value={stats.overdueBooks}
                color="text-red-300"
                bgColor="bg-red-500/20"
              />
            </div>

            {/* Recent Activity */}
            <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-3xl p-8 shadow-2xl hover:shadow-3xl transition-all duration-500">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-2xl font-bold bg-gradient-to-r from-white to-slate-200 bg-clip-text text-transparent flex items-center gap-3">
                  <TrendingUp className="w-8 h-8 text-blue-400" />
                  Recent Activity
                </h3>
              </div>

              <div className="overflow-x-auto rounded-2xl border border-white/10">
                <table className="w-full">
                  <thead>
                    <tr className="bg-white/5 backdrop-blur-sm">
                      <th className="px-6 py-4 text-left text-sm font-bold text-slate-200 uppercase tracking-wider border-b border-white/10">
                        Book Title
                      </th>
                      <th className="px-6 py-4 text-left text-sm font-bold text-slate-200 uppercase tracking-wider border-b border-white/10">
                        Action
                      </th>
                      <th className="px-6 py-4 text-left text-sm font-bold text-slate-200 uppercase tracking-wider border-b border-white/10">
                        Date
                      </th>
                      <th className="px-6 py-4 text-left text-sm font-bold text-slate-200 uppercase tracking-wider border-b border-white/10">
                        Due Date
                      </th>
                      <th className="px-6 py-4 text-center text-sm font-bold text-slate-200 uppercase tracking-wider border-b border-white/10">
                        Status
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentActivity.length === 0 ? (
                      <tr>
                        <td colSpan="5" className="px-6 py-12 text-center text-slate-400">
                          No recent activity
                        </td>
                      </tr>
                    ) : (
                      recentActivity.map((activity) => (
                        <tr
                          key={activity.id}
                          className="hover:bg-white/5 transition-all backdrop-blur-sm border-b border-white/5 last:border-b-0"
                        >
                          <td className="px-6 py-5 font-medium text-white">
                            {activity.bookTitle}
                          </td>
                          <td className="px-6 py-5 text-slate-300">
                            {activity.action}
                          </td>
                          <td className="px-6 py-5 text-slate-400 flex items-center gap-2">
                            <Calendar className="w-4 h-4" />
                            {activity.date}
                          </td>
                          <td className="px-6 py-5 text-slate-400">
                            {activity.dueDate || "—"}
                          </td>
                          <td className="px-6 py-5 text-center">
                            {getStatusBadge(activity.status)}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-3xl p-8 shadow-2xl hover:shadow-3xl transition-all duration-500">
              <h3 className="text-2xl font-bold bg-gradient-to-r from-white to-slate-200 bg-clip-text text-transparent mb-6">
                Quick Actions
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <button className="h-16 px-6 rounded-2xl bg-gradient-to-r from-blue-500 to-purple-600 font-semibold text-white hover:shadow-blue-500/25 hover:shadow-2xl transition-all shadow-xl hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2">
                  <BookOpen className="w-5 h-5" />
                  Browse Books
                </button>
                <button className="h-16 px-6 rounded-2xl bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/20 hover:border-white/30 font-semibold text-white transition-all shadow-lg hover:shadow-xl flex items-center justify-center gap-2">
                  <Clock className="w-5 h-5" />
                  My Issued Books
                </button>
                <button className="h-16 px-6 rounded-2xl bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/20 hover:border-white/30 font-semibold text-white transition-all shadow-lg hover:shadow-xl flex items-center justify-center gap-2">
                  <TrendingUp className="w-5 h-5" />
                  Reading History
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default StudentDashboard;