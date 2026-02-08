import React, { useEffect, useState } from "react";
import api from "../api";
import { toast } from "react-toastify";
import { User as UserIcon,Mail,Shield,Lock,Eye, Pencil, Trash2, X, Users as UsersIcon } from "lucide-react";
import { useSearch } from "../context/SearchContext";

const Users = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [viewId, setViewId] = useState(null);
  const { query, role } = useSearch();

  const [form, setForm] = useState({
    name: "",
    email: "",
    role: "",
    password: "",
  });

  const loadUsers = async () => {
    try {
      setLoading(true);
      const res = await api.get("/users");
      setUsers(res.data);
    } catch (err) {
      toast.error("Failed to load users");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);

      if (editingId) {
        // When editing, only send password if it's been changed
        const updateData = { ...form };
        if (!updateData.password) {
          delete updateData.password;
        }
        await api.put(`/users/${editingId}`, updateData);
        toast.success("User updated successfully");
      } else {
        // When creating, password is required
        await api.post("/users", form);
        toast.success("User added successfully");
      }

      setForm({ name: "", email: "", role: "", password: "" });
      setEditingId(null);
      loadUsers();
    } catch (err) {
      const errorMsg = err.response?.data?.message || "Something went wrong";
      toast.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (user) => {
    setEditingId(user._id);
    setForm({
      name: user.name,
      email: user.email,
      role: user.role,
      password: "", // Leave password empty when editing
    });
  };

  const handleDelete = async (id) => {
    const ok = window.confirm("Are you sure you want to delete this user?");
    if (!ok) return;

    try {
      await api.delete(`/users/${id}`);
      toast.success("User deleted");
      loadUsers();
    } catch (err) {
      toast.error("Failed to delete user");
    }
  };

  const toggleView = (id) => {
    setViewId(viewId === id ? null : id);
  };

  const viewingUser = users.find((u) => u._id === viewId);

  // FILTER LOGIC
  const normalizedQuery = query.trim().toLowerCase();
  const filteredUsers = users.filter((u) => {
    // Search filter (name or email)
    const matchesSearch = normalizedQuery
      ? (u.name?.toLowerCase() || "").includes(normalizedQuery) ||
        (u.email?.toLowerCase() || "").includes(normalizedQuery)
      : true;

    // Role filter
    const matchesRole = role ? u.role?.toLowerCase() === role.toLowerCase() : true;

    return matchesSearch && matchesRole;
  });

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 text-white overflow-x-hidden">
      {/* Hero Banner */}
      <div className="relative pt-20 pb-7 px-4 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-teal-500/10 via-cyan-500/10 to-blue-500/10 blur-3xl -z-10" />
        <div className="max-w-5xl mx-auto text-center">
          <h1 className="text-5xl md:text-6xl font-bold mb-3 leading-tight">
            <span className="block bg-gradient-to-r from-teal-400 via-cyan-400 to-blue-400 bg-clip-text text-transparent">
              Members Directory
            </span>
          </h1>
          <p className="text-xl md:text-2xl text-slate-300 max-w-2xl mx-auto mb-3 leading-relaxed">
            Manage and organize your library members efficiently
          </p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8 space-y-8">
        {/* Add/Edit Form - Glass Card */}
        <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-3xl p-8 shadow-2xl hover:shadow-3xl transition-all duration-500">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-3xl font-bold bg-gradient-to-r from-white to-slate-200 bg-clip-text text-transparent">
              {editingId ? "Edit Member" : "Add New Member"}
            </h2>
            {editingId && (
              <button
                onClick={() => {
                  setEditingId(null);
                  setForm({ name: "", email: "", role: "", password: "" });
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
              <div className="animate-spin h-10 w-10 rounded-full border-3 border-teal-400 border-b-transparent shadow-lg" />
            </div>
          )}

          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-300 flex items-center gap-2">
                <UserIcon className="w-4 h-4 text-emerald-400" />
                Full Name*</label>
              <input
                className="w-full h-14 px-4 rounded-2xl bg-white/5 backdrop-blur-sm border border-white/20 hover:border-white/30 focus:border-teal-400/50 focus:outline-none transition-all text-white placeholder-slate-400 shadow-lg"
                placeholder="Enter member name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-300 flex items-center gap-2">
                <Mail className="w-4 h-4 text-cyan-400" />
                Email Address*
                </label>
              <input
                type="email"
                className="w-full h-14 px-4 rounded-2xl bg-white/5 backdrop-blur-sm border border-white/20 hover:border-white/30 focus:border-cyan-400/50 focus:outline-none transition-all text-white placeholder-slate-400 shadow-lg"
                placeholder="member@example.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
              />
            </div>

            <div className="space-y-2 md:col-span-2">
              <label className="text-sm font-semibold text-slate-300 flex items-center gap-2">
                <Shield className="w-4 h-4 text-blue-400" />
                Role* 
                </label>
              <select
                className="w-full h-14 px-4 rounded-2xl bg-white/5 backdrop-blur-sm border border-white/20 hover:border-white/30 focus:border-blue-400/50 focus:outline-none transition-all text-white placeholder-slate-400 shadow-lg"
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
                required
              >
                <option value="" className="bg-slate-800">Select a role</option>
                <option value="admin" className="bg-slate-800">Admin</option>
                <option value="student" className="bg-slate-800">Student</option>
                <option value="faculty" className="bg-slate-800">Faculty</option>
              </select>
            </div>

            <div className="space-y-2 md:col-span-2">
              <label className="text-sm font-semibold text-slate-300 flex items-center gap-2">
                <Lock className="w-4 h-4 text-purple-400" />
                Password {editingId && <span className="text-slate-500 text-xs">(leave blank to keep current)</span>}
              </label>
              <input
                type="password"
                className="w-full h-14 px-4 rounded-2xl bg-white/5 backdrop-blur-sm border border-white/20 hover:border-white/30 focus:border-purple-400/50 focus:outline-none transition-all text-white placeholder-slate-400 shadow-lg"
                placeholder={editingId ? "Enter new password (optional)" : "Enter password"}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                required={!editingId}
              />
            </div>

            <div className="md:col-span-2 pt-2">
              <button
                type="submit"
                disabled={loading}
                className={`w-full h-14 px-8 rounded-2xl font-semibold text-lg flex items-center justify-center transition-all duration-300 shadow-xl ${
                  loading
                    ? "bg-slate-600/50 backdrop-blur-sm cursor-not-allowed"
                    : "bg-gradient-to-r from-teal-500 via-cyan-500 to-blue-500 hover:shadow-teal-500/25 hover:scale-[1.02] active:scale-[0.98]"
                }`}
              >
                {loading ? (
                  <>
                    <div className="animate-spin h-5 w-5 rounded-full border-2 border-white border-b-transparent mr-2" />
                    Saving...
                  </>
                ) : editingId ? (
                  "Update Member"
                ) : (
                  "Add Member"
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Users Table - Glass Card */}
        <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-3xl p-8 shadow-2xl hover:shadow-3xl transition-all duration-500">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-2xl font-bold bg-gradient-to-r from-white to-slate-200 bg-clip-text text-transparent">
              Members List
            </h3>
            {query || role ? (
              <div className="text-sm text-slate-400">
                Showing {filteredUsers.length} of {users.length} members
              </div>
            ) : null}
          </div>

          <div className="overflow-x-auto rounded-2xl border border-white/10">
            <table className="w-full">
              <thead>
                <tr className="bg-white/5 backdrop-blur-sm sticky top-0 z-10">
                  <th className="px-6 py-4 text-left text-sm font-bold text-slate-200 uppercase tracking-wider border-b border-white/10">
                    Name
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-bold text-slate-200 uppercase tracking-wider border-b border-white/10">
                    Email
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-bold text-slate-200 uppercase tracking-wider border-b border-white/10">
                    Role
                  </th>
                  <th className="px-6 py-4 text-center text-sm font-bold text-slate-200 uppercase tracking-wider border-b border-white/10">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="px-6 py-12 text-center text-slate-400">
                      {query || role ? "No members match your filters" : "No members available"}
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((user) => (
                    <tr
                      key={user._id}
                      className="hover:bg-white/5 transition-all backdrop-blur-sm border-b border-white/5 last:border-b-0"
                    >
                      <td className="px-6 py-5 font-medium text-white">{user.name}</td>
                      <td className="px-6 py-5 text-slate-300">{user.email}</td>
                      <td className="px-6 py-5">
                        <span className={`px-3 py-1 rounded-full text-sm border ${
                          user.role === "admin"
                            ? "bg-gradient-to-r from-purple-500/20 to-pink-500/20 text-purple-200 border-purple-500/30"
                            : user.role === "student"
                            ? "bg-gradient-to-r from-teal-500/20 to-cyan-500/20 text-teal-200 border-teal-500/30"
                            : "bg-gradient-to-r from-blue-500/20 to-indigo-500/20 text-blue-200 border-blue-500/30"
                        }`}>
                          {user.role}
                        </span>
                      </td>
                      <td className="px-6 py-5">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => toggleView(user._id)}
                            className="p-3 rounded-2xl bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/20 hover:border-white/30 transition-all shadow-lg hover:shadow-xl text-teal-300 hover:text-teal-200"
                            title="View Details"
                          >
                            <Eye className="w-5 h-5" />
                          </button>
                          <button
                            onClick={() => handleEdit(user)}
                            className="p-3 rounded-2xl bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/20 hover:border-white/30 transition-all shadow-lg hover:shadow-xl text-cyan-300 hover:text-cyan-200"
                            title="Edit Member"
                          >
                            <Pencil className="w-5 h-5" />
                          </button>
                          <button
                            onClick={() => handleDelete(user._id)}
                            className="p-3 rounded-2xl bg-white/10 hover:bg-red-500/20 backdrop-blur-sm border border-white/20 hover:border-red-500/30 transition-all shadow-lg hover:shadow-xl text-red-300 hover:text-red-200"
                            title="Delete Member"
                          >
                            <Trash2 className="w-5 h-5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* View Modal - Compact Card Design */}
      {viewingUser && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center p-4 z-50">
          <div className="backdrop-blur-2xl bg-white/10 border border-white/20 rounded-3xl shadow-2xl max-w-md w-full mx-4">
            {/* Modal Content */}
            <div className="p-8 space-y-6">
              {/* Close Button */}
              <div className="flex justify-end">
                <button
                  onClick={() => setViewId(null)}
                  className="p-2 rounded-xl bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/20 hover:border-white/30 transition-all"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Profile Avatar */}
              <div className="flex justify-center">
                <div className="w-24 h-24 rounded-full bg-gradient-to-br from-teal-400 to-cyan-500 flex items-center justify-center shadow-2xl">
                  <UsersIcon className="w-12 h-12 text-white" />
                </div>
              </div>

              {/* Member Info */}
              <div className="text-center space-y-4">
                <div>
                  <h3 className="text-2xl font-bold text-white mb-1">
                    {viewingUser.name}
                  </h3>
                  <p className="text-slate-400 text-sm">
                    {viewingUser.email}
                  </p>
                </div>

                {/* Role Badge */}
                <div className="flex justify-center">
                  <span className={`inline-flex items-center px-6 py-2 rounded-full text-sm font-bold backdrop-blur-sm border shadow-lg ${
                    viewingUser.role === "admin"
                      ? "bg-purple-500/20 text-purple-200 border-purple-500/40"
                      : viewingUser.role === "student"
                      ? "bg-teal-500/20 text-teal-200 border-teal-500/40"
                      : "bg-blue-500/20 text-blue-200 border-blue-500/40"
                  }`}>
                    {viewingUser.role.toUpperCase()}
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 pt-4">
                <button
                  onClick={() => {
                    setViewId(null);
                    handleEdit(viewingUser);
                  }}
                  className="flex-1 px-6 py-3 bg-gradient-to-r from-teal-500 to-cyan-600 rounded-xl font-semibold text-white hover:shadow-teal-500/25 hover:shadow-xl transition-all shadow-lg hover:scale-[1.02] active:scale-[0.98]"
                >
                  Edit
                </button>
                <button
                  onClick={() => setViewId(null)}
                  className="flex-1 px-6 py-3 bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/20 hover:border-white/30 rounded-xl font-semibold text-white transition-all shadow-lg"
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

export default Users;