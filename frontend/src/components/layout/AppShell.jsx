import { useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { useAuth } from "@/features/auth/hooks/useAuth";
import AppHeader from "./AppHeader";
import AppSidebar from "./AppSidebar";
import { navigationItems } from "./navigation";
import "./app-shell.css";

function AppShell({ children }) {
  const { user, error, logout } = useAuth();
  const location = useLocation();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const currentPage = navigationItems.find(
    (item) => item.path === location.pathname
  );
  const pageTitle = currentPage?.title || "Dashboard";

  return (
    <div
      className={[
        "app-shell",
        sidebarCollapsed ? "is-sidebar-collapsed" : "",
        mobileSidebarOpen ? "is-mobile-sidebar-open" : "",
      ].filter(Boolean).join(" ")}
    >
      <AppSidebar
        roles={user.roles}
        collapsed={sidebarCollapsed}
        onToggleCollapsed={() => setSidebarCollapsed((collapsed) => !collapsed)}
        onNavigate={() => setMobileSidebarOpen(false)}
      />

      {mobileSidebarOpen && (
        <button
          aria-label="Close navigation"
          className="app-sidebar-backdrop"
          onClick={() => setMobileSidebarOpen(false)}
          type="button"
        />
      )}

      <div className="app-shell-main">
        <AppHeader
          title={pageTitle}
          user={user}
          roles={user.roles}
          onOpenNavigation={() => setMobileSidebarOpen(true)}
          onSignOut={logout}
        />
        <main className="app-content" id="main-content">
          {error && <p className="app-alert" role="alert">{error}</p>}
          {children || <Outlet />}
        </main>
      </div>
    </div>
  );
}

export default AppShell;
