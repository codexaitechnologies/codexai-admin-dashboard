import { useEffect, useState } from "react";
import { Outlet, useNavigate, Link, useLocation } from "react-router";
import { 
  LayoutDashboard, 
  Users, 
  BookOpen, 
  List, 
  CreditCard, 
  TrendingUp, 
  LogOut,
  Code2,
  Menu,
  X,
  FileText,
  Ticket,
  ScrollText,
  LifeBuoy,
  CalendarClock
} from "lucide-react";
import { Button } from "./ui/button";
import { isAuthenticated, logout, getUserData, isTokenExpired } from "../../lib/api/auth";
import { logger } from "../../lib/utils/logger";
import type { StoredUserData } from "../../lib/api/types";

const navItems = [
  { path: "/", label: "Overview", icon: LayoutDashboard },
  { path: "/students", label: "Students", icon: Users },
  { path: "/courses", label: "Courses", icon: BookOpen },
  { path: "/brochures", label: "Brochures", icon: FileText },
  { path: "/legal-documents", label: "Legal Documents", icon: ScrollText },
  { path: "/support-queries", label: "Support Queries", icon: LifeBuoy },
  { path: "/coupons", label: "Coupons", icon: Ticket },
  { path: "/curriculum", label: "Curriculum", icon: List },
  { path: "/payments", label: "Payments", icon: CreditCard },
  { path: "/emi", label: "EMI Management", icon: CalendarClock },
  { path: "/revenue", label: "Revenue", icon: TrendingUp },
];

export function DashboardLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [userData, setUserData] = useState<StoredUserData | null>(null);

  useEffect(() => {
    // Check if user is authenticated
    if (!isAuthenticated()) {
      logger.warn("User not authenticated, redirecting to login");
      navigate("/login");
      return;
    }

    // Check if token is expired
    if (isTokenExpired()) {
      logger.warn("Token expired, logging out");
      logout();
      navigate("/login");
      return;
    }

    // Get and set user data
    const user = getUserData();
    if (user) {
      setUserData(user);
      logger.info("User data loaded:", user.email);
    }
  }, [navigate]);

  const handleLogout = () => {
    logger.info("User logging out");
    logout();
    navigate("/login");
  };

  const userInitial = userData?.name?.charAt(0).toUpperCase() || "A";

  return (
    <div className="min-h-screen bg-gray-950">
      {/* Sidebar */}
      <aside 
        className={`fixed top-0 left-0 z-40 h-screen transition-transform ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } md:translate-x-0 w-64 bg-gray-900 border-r border-gray-800`}
      >
        <div className="h-full flex flex-col">
          {/* Logo */}
          <div className="p-6 border-b border-gray-800">
            <div className="flex items-center gap-3">
              <div className="bg-gradient-to-br from-blue-500 to-purple-600 p-2 rounded-lg">
                <Code2 className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-white">CodeXAI</h1>
                <p className="text-xs text-gray-400">Admin Dashboard</p>
              </div>
            </div>
            <button 
              onClick={() => setSidebarOpen(false)}
              className="md:hidden absolute top-4 right-4 text-gray-400 hover:text-white"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4 space-y-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                    isActive
                      ? "bg-gradient-to-r from-blue-600 to-purple-600 text-white"
                      : "text-gray-400 hover:bg-gray-800 hover:text-white"
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Logout */}
          <div className="p-4 border-t border-gray-800">
            <Button
              onClick={handleLogout}
              variant="ghost"
              className="w-full justify-start text-gray-400 hover:text-white hover:bg-gray-800"
            >
              <LogOut className="w-5 h-5 mr-3" />
              Logout
            </Button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="md:ml-64">
        {/* Top Bar */}
        <header className="bg-gray-900 border-b border-gray-800 p-4 sticky top-0 z-30">
          <div className="flex items-center justify-between">
            <button
              onClick={() => setSidebarOpen(true)}
              className="md:hidden text-gray-400 hover:text-white"
            >
              <Menu className="w-6 h-6" />
            </button>
            <div className="flex items-center gap-4 ml-auto">
              <div className="text-right">
                <p className="text-sm text-white">{userData?.name || "Loading..."}</p>
                <p className="text-xs text-gray-400">{userData?.email || ""}</p>
              </div>
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-semibold">
                {userInitial}
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="p-6">
          <Outlet />
        </main>
      </div>

      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
}
