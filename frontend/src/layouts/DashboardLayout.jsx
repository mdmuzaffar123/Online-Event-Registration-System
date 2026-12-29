import { useState } from "react";
import { NavLink, Outlet, Link, useNavigate } from "react-router-dom";
import {
  LayoutDashboard, CalendarPlus, CalendarDays, Ticket, Users, UserCircle,
  Bell, Settings, LogOut, Menu, X, Sun, Moon, Tags, BarChart3, Mail, ClipboardList, Home,
} from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import { useTheme } from "../context/ThemeContext.jsx";
import { classNames } from "../utils/format.js";

const ICONS = {
  dashboard: LayoutDashboard, calendar: CalendarDays, calendarPlus: CalendarPlus,
  ticket: Ticket, users: Users, user: UserCircle, bell: Bell, settings: Settings,
  tags: Tags, chart: BarChart3, mail: Mail, list: ClipboardList,
};

const userNav = [
  { to: "/dashboard", label: "Overview", icon: "dashboard", end: true },
  { to: "/dashboard/registrations", label: "My Registrations", icon: "list" },
  { to: "/dashboard/tickets", label: "My Tickets", icon: "ticket" },
  { to: "/dashboard/notifications", label: "Notifications", icon: "bell" },
  { to: "/dashboard/profile", label: "Profile Settings", icon: "user" },
];

const adminNav = [
  { to: "/admin", label: "Dashboard", icon: "dashboard", end: true },
  { to: "/admin/events", label: "Manage Events", icon: "calendar", end: true },
  { to: "/admin/events/new", label: "Add New Event", icon: "calendarPlus" },
  { to: "/admin/registrations", label: "Registrations", icon: "list" },
  { to: "/admin/users", label: "Manage Users", icon: "users" },
  { to: "/admin/categories", label: "Categories", icon: "tags" },
  { to: "/admin/reports", label: "Reports & Analytics", icon: "chart" },
  { to: "/admin/messages", label: "Contact Messages", icon: "mail" },
  { to: "/admin/settings", label: "Settings", icon: "settings" },
];

export default function DashboardLayout({ variant = "user" }) {
  const nav = variant === "admin" ? adminNav : userNav;
  const [open, setOpen] = useState(false);
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate("/");
  }

  const SidebarInner = (
    <div className="flex h-full flex-col">
      <Link to="/" className="flex items-center gap-2 px-5 py-4 text-lg font-bold text-slate-800 dark:text-white">
        <span className="grid h-9 w-9 place-items-center rounded-lg bg-brand-600 text-white">
          <CalendarDays className="h-5 w-5" />
        </span>
        Event<span className="text-brand-600">Hub</span>
      </Link>

      <div className="px-3">
        <p className="px-2 pb-2 pt-1 text-xs font-semibold uppercase tracking-wide text-slate-400">
          {variant === "admin" ? "Admin Panel" : "My Account"}
        </p>
        <nav className="space-y-1">
          {nav.map((item) => {
            const Icon = ICONS[item.icon] || LayoutDashboard;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  classNames(
                    "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                    isActive
                      ? "bg-brand-600 text-white"
                      : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                  )
                }
              >
                <Icon className="h-5 w-5" />
                {item.label}
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="mt-auto space-y-1 px-3 pb-4">
        <NavLink to="/" className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800">
          <Home className="h-5 w-5" /> Back to site
        </NavLink>
        <button onClick={handleLogout} className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20">
          <LogOut className="h-5 w-5" /> Logout
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-gray-50 dark:bg-slate-950">
      {/* Desktop sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 lg:block">
        {SidebarInner}
      </aside>

      {/* Mobile sidebar */}
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-slate-900/50" onClick={() => setOpen(false)} />
          <aside className="absolute left-0 top-0 h-full w-64 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
            {SidebarInner}
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-3">
          <button onClick={() => setOpen(true)} className="rounded-lg p-2 text-slate-600 dark:text-slate-300 lg:hidden">
            <Menu className="h-6 w-6" />
          </button>
          <div className="hidden lg:block" />
          <div className="flex items-center gap-3">
            <button onClick={toggleTheme} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800">
              {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </button>
            <div className="flex items-center gap-2">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-brand-100 text-brand-700 dark:bg-brand-900/40 dark:text-brand-300 text-sm font-semibold">
                {(user?.name || "U").charAt(0).toUpperCase()}
              </span>
              <div className="hidden sm:block">
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-100 leading-tight">{user?.name || "User"}</p>
                <p className="text-xs text-slate-400 capitalize">{user?.role || "user"}</p>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
