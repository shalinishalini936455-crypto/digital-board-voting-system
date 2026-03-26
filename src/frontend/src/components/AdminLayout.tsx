import { Link, Navigate, Outlet, useRouterState } from "@tanstack/react-router";
import {
  Bell,
  ChevronRight,
  FileText,
  LayoutDashboard,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import { useState } from "react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useIsAdmin } from "../hooks/useQueries";

const navItems = [
  { label: "Dashboard", icon: LayoutDashboard, path: "/admin" },
  { label: "Notices", icon: FileText, path: "/admin/notices" },
];

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const routerState = useRouterState();
  const currentPath = routerState.location.pathname;
  const { clear, identity, isInitializing } = useInternetIdentity();
  const { data: isAdmin, isLoading } = useIsAdmin();

  if (!isInitializing && !identity) {
    return <Navigate to="/admin/login" />;
  }

  if (!isLoading && isAdmin === false) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="glass-card rounded-2xl p-8 text-center">
          <p className="text-foreground text-lg font-semibold mb-2">
            Access Denied
          </p>
          <p className="text-muted-foreground text-sm">
            You do not have admin privileges.
          </p>
          <button
            type="button"
            onClick={() => clear()}
            className="mt-4 px-4 py-2 rounded-lg bg-destructive text-destructive-foreground text-sm"
          >
            Log Out
          </button>
        </div>
      </div>
    );
  }

  const isActive = (path: string) => {
    if (path === "/admin") return currentPath === "/admin";
    return currentPath.startsWith(path);
  };

  return (
    <div className="flex min-h-screen">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          role="button"
          tabIndex={0}
          aria-label="Close sidebar"
          className="fixed inset-0 bg-black/50 z-20 lg:hidden"
          onClick={() => setSidebarOpen(false)}
          onKeyDown={(e) => e.key === "Escape" && setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 h-full w-60 z-30 flex flex-col transition-transform duration-300 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0`}
        style={{
          background: "oklch(0.12 0.03 255)",
          borderRight: "1px solid oklch(0.95 0.022 255 / 6%)",
          backdropFilter: "blur(16px)",
        }}
      >
        {/* Brand */}
        <div
          className="px-5 py-6 border-b"
          style={{ borderColor: "oklch(0.95 0.022 255 / 6%)" }}
        >
          <div className="flex items-center gap-2">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-black"
              style={{
                background: "oklch(0.82 0.135 200 / 20%)",
                color: "oklch(0.82 0.135 200)",
              }}
            >
              D
            </div>
            <span
              className="text-sm font-bold tracking-widest"
              style={{ color: "oklch(0.82 0.135 200)" }}
            >
              DNBS
            </span>
          </div>
          <p
            className="text-xs mt-1"
            style={{ color: "oklch(0.61 0.055 255)" }}
          >
            Admin Portal
          </p>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-1">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              data-ocid={`nav.${item.label.toLowerCase()}.link`}
              onClick={() => setSidebarOpen(false)}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                isActive(item.path)
                  ? "nav-pill-active"
                  : "text-muted-foreground hover:bg-white/5 hover:text-foreground"
              }`}
            >
              <item.icon size={16} />
              {item.label}
              {isActive(item.path) && (
                <ChevronRight size={12} className="ml-auto" />
              )}
            </Link>
          ))}
        </nav>

        {/* User / Logout */}
        <div
          className="px-3 pb-6"
          style={{ borderTop: "1px solid oklch(0.95 0.022 255 / 6%)" }}
        >
          <div className="pt-4">
            {identity && (
              <p
                className="text-xs px-3 mb-2 truncate"
                style={{ color: "oklch(0.61 0.055 255)" }}
              >
                {identity.getPrincipal().toString().slice(0, 16)}...
              </p>
            )}
            <button
              type="button"
              data-ocid="nav.logout.button"
              onClick={() => clear()}
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium w-full transition-all duration-200 text-destructive hover:bg-destructive/10"
            >
              <LogOut size={16} />
              Log Out
            </button>
          </div>
        </div>
      </aside>

      {/* Main content area */}
      <div className="flex-1 flex flex-col lg:pl-60">
        {/* Top header */}
        <header
          className="sticky top-0 z-10 flex items-center justify-between px-4 sm:px-6 h-16"
          style={{
            background: "oklch(0.13 0.035 255 / 80%)",
            borderBottom: "1px solid oklch(0.95 0.022 255 / 8%)",
            backdropFilter: "blur(12px)",
          }}
        >
          <button
            type="button"
            className="lg:hidden p-2 rounded-lg hover:bg-white/5"
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
          <div className="hidden sm:block">
            <span className="text-sm text-muted-foreground">
              Admin Dashboard
            </span>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              className="relative p-2 rounded-lg hover:bg-white/5 transition-colors"
            >
              <Bell size={18} className="text-muted-foreground" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-red-500" />
            </button>
            <div
              className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold"
              style={{
                background: "oklch(0.82 0.135 200 / 20%)",
                color: "oklch(0.82 0.135 200)",
              }}
            >
              A
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 overflow-auto">
          <Outlet />
        </main>

        <footer className="px-6 py-4 text-center">
          <div
            className="inline-block px-6 py-3 rounded-2xl text-xs"
            style={{
              background: "oklch(0.95 0.022 255 / 5%)",
              border: "1px solid oklch(0.95 0.022 255 / 8%)",
              color: "oklch(0.61 0.055 255)",
            }}
          >
            Digital Notice Board System &nbsp;·&nbsp;
            <a
              href="https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=dnbs"
              className="hover:text-foreground transition-colors"
            >
              Built with caffeine.ai
            </a>
            &nbsp;·&nbsp; © {new Date().getFullYear()}
          </div>
        </footer>
      </div>
    </div>
  );
}
