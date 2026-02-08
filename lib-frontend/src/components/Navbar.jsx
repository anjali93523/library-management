import { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import {
  User,
  LogOut,
  Library,
  Search as SearchIcon,
  SlidersHorizontal,
  ChevronRight,
} from "lucide-react";
import { toast } from "react-toastify";
import { useSearch } from "../context/SearchContext";

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { 
    query, 
    setQuery, 
    category, 
    setCategory, 
    year, 
    setYear,
    role,
    setRole,
    clearFilters 
  } = useSearch();

  const [user, setUser] = useState(null);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showFilterMenu, setShowFilterMenu] = useState(false);
  const [showCategorySubmenu, setShowCategorySubmenu] = useState(false);
  const [showYearSubmenu, setShowYearSubmenu] = useState(false);
  const [showRoleSubmenu, setShowRoleSubmenu] = useState(false);

  const onBooksPage = location.pathname.startsWith("/books");
  const onMembersPage = location.pathname.startsWith("/users");

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) setUser(JSON.parse(storedUser));
  }, []);

  useEffect(() => {
    const handleClickOutside = () => {
      if (showFilterMenu) {
        setShowFilterMenu(false);
        setShowCategorySubmenu(false);
        setShowYearSubmenu(false);
        setShowRoleSubmenu(false);
      }
    };

    if (showFilterMenu) {
      document.addEventListener("click", handleClickOutside);
    }
    return () => {
      document.removeEventListener("click", handleClickOutside);
    };
  }, [showFilterMenu]);

  const isLoggedIn = !!user;
  const userRole = user?.role;

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    setUser(null);
    toast.success("Logged out successfully");
    navigate("/");
  };

  // Book filter options
  const categories = [
    "Fiction",
    "Non-Fiction",
    "Science",
    "History",
    "Biography",
    "Technology",
    "Arts",
  ];
  const years = ["2024", "2023", "2022", "2021", "2020", "2019", "2018"];

  // User/Member filter options
  const roles = ["admin", "student", "faculty"];

  return (
    <nav className="sticky top-0 z-50 bg-slate-950/60 backdrop-blur-xl backdrop-saturate-200 border-b border-white/10 shadow-[0_10px_24px_rgba(255,255,255,0.06)]">
      <div className="max-w-8xl mx-auto px-4 py-3">
        <div className="flex items-center justify-between gap-8">
          {/* Left: Logo and Navigation Links */}
          <div className="flex items-center gap-6">
            <Link
              to="/dashboard"
              className="flex items-center gap-2 group shrink-0"
            >
              <Library className="w-6 h-6 text-sky-300 group-hover:text-sky-400 transition-colors" />
              <span className="text-xl font-normal text-slate-50 tracking-tight">
                LIBRARIUM
              </span>
            </Link>

            <div className="hidden md:flex items-center gap-1">
              {!isLoggedIn && (
                <Link
                  to="/"
                  className="px-3 py-1.5 text-md text-slate-200 hover:text-white transition-colors"
                >
                  Home
                </Link>
              )}

              {userRole === "admin" && (
                <>
                  <Link
                    to="/dashboard"
                    className="px-3 py-1.5 text-md text-white hover:text-teal-400 transition-colors"
                  >
                    Dashboard
                  </Link>
                  <Link
                    to="/users"
                    className="px-3 py-1.5 text-md text-white hover:text-teal-400 transition-colors"
                  >
                    Members
                  </Link>
                  <Link
                    to="/books"
                    className="px-3 py-1.5 text-md text-white hover:text-teal-400 transition-colors"
                  >
                    Books
                  </Link>
                </>
              )}

              {userRole === "student" && (
                <>
                  <Link
                    to="/student-dashboard"
                    className="px-3 py-1.5 text-md text-white hover:text-teal-400 transition-colors"
                  >
                    Dashboard
                  </Link>
                  <Link
                    to="/home"
                    className="px-3 py-1.5 text-md text-white hover:text-teal-400 transition-colors"
                  >
                    Home
                  </Link>
                  <Link
                    to="/books"
                    className="px-3 py-1.5 text-md text-white hover:text-teal-400 transition-colors"
                  >
                    Books
                  </Link>
                </>
              )}
            </div>
          </div>

          {/* Center: Search Bar */}
          <div className="flex-1 max-w-2xl hidden lg:flex items-center gap-3">
            <div className="flex-1 relative">
              {(onBooksPage || onMembersPage) && (
                <>
                  <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white" />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={
                      onBooksPage
                        ? "Search books by title or author..."
                        : "Search members by name or email..."
                    }
                    className="
                      w-full pl-10 pr-4 py-2 text-sm
                      text-slate-100 placeholder-slate-350
                      bg-slate-900/40
                      border border-white/10
                      rounded-xl
                      focus:outline-none focus:ring-2 focus:ring-sky-400/70 focus:border-transparent
                      transition-all
                      backdrop-blur-md
                    "
                  />
                </>
              )}
            </div>

            {/* Filter Button - Show on Books or Members page */}
            {(onBooksPage || onMembersPage) && (
              <div className="relative">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowFilterMenu(!showFilterMenu);
                  }}
                  className="
                    flex items-center gap-2 px-4 py-2 text-sm
                    text-slate-100
                    bg-slate-900/40
                    border border-white/10
                    rounded-xl
                    hover:bg-slate-900/60
                    transition-colors
                    backdrop-blur-md
                  "
                >
                  <SlidersHorizontal className="w-4 h-4" />
                  <span>Filter</span>
                  {((onBooksPage && (category || year)) || (onMembersPage && role)) && (
                    <span className="w-2 h-2 bg-sky-400 rounded-full" />
                  )}
                </button>

                {showFilterMenu && (
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="
                      absolute right-0 mt-2 w-48
                      bg-slate-900/80
                      border border-white/10
                      rounded-xl shadow-xl py-2
                      backdrop-blur-xl
                    "
                  >
                    {/* BOOKS PAGE FILTERS */}
                    {onBooksPage && (
                      <>
                        {/* Category Option */}
                        <div
                          className="relative"
                          onMouseEnter={() => {
                            setShowCategorySubmenu(true);
                            setShowYearSubmenu(false);
                          }}
                          onMouseLeave={() => setShowCategorySubmenu(false)}
                        >
                          <button className="w-full px-4 py-2 text-left text-sm text-slate-100 hover:bg-white/5 transition-colors flex items-center justify-between">
                            <span>Category</span>
                            <ChevronRight className="w-4 h-4" />
                          </button>

                          {showCategorySubmenu && (
                            <div
                              onMouseEnter={() => setShowCategorySubmenu(true)}
                              className="
                                absolute right-0 translate-x-full top-0 w-44
                                bg-slate-900/90
                                border border-white/10
                                rounded-xl shadow-xl py-2 mr-1
                                backdrop-blur-xl
                              "
                            >
                              {categories.map((cat) => (
                                <button
                                  key={cat}
                                  onClick={() => setCategory(cat)}
                                  className={`w-full text-left px-4 py-2 text-sm transition-colors ${
                                    category === cat
                                      ? "bg-sky-500/20 text-sky-200 font-medium"
                                      : "text-slate-100 hover:bg-white/5"
                                  }`}
                                >
                                  {cat}
                                </button>
                              ))}
                            </div>
                          )}
                        </div>

                        {/* Year Option */}
                        <div
                          className="relative"
                          onMouseEnter={() => {
                            setShowYearSubmenu(true);
                            setShowCategorySubmenu(false);
                          }}
                          onMouseLeave={() => setShowYearSubmenu(false)}
                        >
                          <button className="w-full px-4 py-2 text-left text-sm text-slate-100 hover:bg-white/5 transition-colors flex items-center justify-between">
                            <span>Year</span>
                            <ChevronRight className="w-4 h-4" />
                          </button>

                          {showYearSubmenu && (
                            <div
                              onMouseEnter={() => setShowYearSubmenu(true)}
                              className="
                                absolute right-0 translate-x-full top-0 w-44
                                bg-slate-900/90
                                border border-white/10
                                rounded-xl shadow-xl py-2 mr-1
                                backdrop-blur-xl
                              "
                            >
                              {years.map((yr) => (
                                <button
                                  key={yr}
                                  onClick={() => setYear(yr)}
                                  className={`w-full text-left px-4 py-2 text-sm transition-colors ${
                                    year === yr
                                      ? "bg-sky-500/20 text-sky-200 font-medium"
                                      : "text-slate-100 hover:bg-white/5"
                                  }`}
                                >
                                  {yr}
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      </>
                    )}

                    {/* MEMBERS PAGE FILTERS */}
                    {onMembersPage && (
                      <div
                        className="relative"
                        onMouseEnter={() => setShowRoleSubmenu(true)}
                        onMouseLeave={() => setShowRoleSubmenu(false)}
                      >
                        <button className="w-full px-4 py-2 text-left text-sm text-slate-100 hover:bg-white/5 transition-colors flex items-center justify-between">
                          <span>Role</span>
                          <ChevronRight className="w-4 h-4" />
                        </button>

                        {showRoleSubmenu && (
                          <div
                            onMouseEnter={() => setShowRoleSubmenu(true)}
                            className="
                              absolute right-0 translate-x-full top-0 w-44
                              bg-slate-900/90
                              border border-white/10
                              rounded-xl shadow-xl py-2 mr-1
                              backdrop-blur-xl
                            "
                          >
                            {roles.map((r) => (
                              <button
                                key={r}
                                onClick={() => setRole(r)}
                                className={`w-full text-left px-4 py-2 text-sm transition-colors capitalize ${
                                  role === r
                                    ? "bg-sky-500/20 text-sky-200 font-medium"
                                    : "text-slate-100 hover:bg-white/5"
                                }`}
                              >
                                {r}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Clear Filters Button */}
                    {((onBooksPage && (category || year)) || (onMembersPage && role)) && (
                      <div className="border-t border-white/10 mt-2 pt-2">
                        <button
                          onClick={() => clearFilters()}
                          className="w-full px-4 py-2 text-left text-sm text-rose-300 hover:bg-rose-500/10 transition-colors"
                        >
                          Clear Filters
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right: User Menu or Auth Buttons */}
          <div className="flex items-center gap-3 shrink-0">
            {isLoggedIn ? (
              <div className="relative">
                <button
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  className="flex items-center gap-2 px-3 py-1.5 text-sm text-slate-100 hover:bg-white/5 rounded-xl transition-colors"
                >
                  <div className="w-8 h-8 bg-sky-500/30 border border-sky-400/40 rounded-full flex items-center justify-center backdrop-blur-sm">
                    <User className="w-4 h-4 text-sky-200" />
                  </div>
                  <span className="hidden xl:block font-medium">
                    {user.name}
                  </span>
                </button>

                {showUserMenu && (
                  <div className="absolute right-0 mt-2 w-56 bg-slate-900/90 border border-white/10 rounded-xl shadow-xl py-2 backdrop-blur-xl">
                    <div className="px-4 py-3 border-b border-white/10">
                      <p className="text-sm font-medium text-slate-50">
                        {user.name}
                      </p>
                      <p className="text-xs text-slate-400 mt-0.5">
                        {user.email}
                      </p>
                      <span className="inline-block mt-2 px-2 py-1 bg-sky-500/20 text-sky-200 text-xs rounded-md font-medium">
                        {user.role}
                      </span>
                    </div>

                    <button className="w-full px-4 py-2 text-left text-sm text-slate-100 hover:bg-white/5 transition-colors">
                      Profile Settings
                    </button>

                    {userRole === "student" && (
                      <button className="w-full px-4 py-2 text-left text-sm text-slate-100 hover:bg-white/5 transition-colors">
                        My Books
                      </button>
                    )}

                    <div className="border-t border-white/10 mt-2 pt-2">
                      <button
                        onClick={handleLogout}
                        className="w-full px-4 py-2 text-left text-sm text-rose-300 hover:bg-rose-500/10 transition-colors flex items-center gap-2"
                      >
                        <LogOut className="w-4 h-4" />
                        Logout
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/"
                  className="px-4 py-1.5 text-sm text-slate-100 hover:text-white transition-colors"
                >
                  Login
                </Link>
                <Link
                  to="/signup"
                  className="px-4 py-1.5 text-sm bg-gradient-to-r from-sky-500 to-purple-500 text-white rounded-xl hover:shadow-lg hover:shadow-sky-500/40 transition-all"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;