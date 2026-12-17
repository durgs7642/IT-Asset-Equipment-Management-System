import { useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { cn } from "cn";
import { useAuth } from "@/features/auth/hooks/useAuth";
import AppHeader from "./AppHeader";
import AppSidebar from "./AppSidebar";
import { navigationItems } from "./navigation";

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
    <div className="min-h-screen bg-background">
      <AppSidebar
        roles={user.roles}
        collapsed={sidebarCollapsed}
        mobileOpen={mobileSidebarOpen}
        onToggleCollapsed={() => setSidebarCollapsed((collapsed) => !collapsed)}
        onNavigate={() => setMobileSidebarOpen(false)}
      />

      {mobileSidebarOpen && (
        <button
          aria-label="Close navigation"
          className="hidden max-[900px]:fixed max-[900px]:inset-0 max-[900px]:z-[25] max-[900px]:block max-[900px]:border-0 max-[900px]:bg-slate-900/35"
          onClick={() => setMobileSidebarOpen(false)}
          type="button"
        />
      )}

      <div
        className={cn(
          "min-h-screen transition-[margin-left] duration-200 motion-reduce:transition-none max-[900px]:ml-0",
          sidebarCollapsed ? "ml-[76px]" : "ml-64"
        )}
      >
        <AppHeader
          title={pageTitle}
          user={user}
          roles={user.roles}
          onOpenNavigation={() => setMobileSidebarOpen(true)}
          onSignOut={logout}
        />
        <main
          className="mx-auto min-h-[calc(100vh-64px)] w-full max-w-[1440px] p-8 max-[900px]:p-6 max-[520px]:px-4 max-[520px]:py-5"
          id="main-content"
        >
          {error && (
            <p
              className="mb-5 rounded-lg border border-destructive p-3 text-[13px] text-destructive"
              role="alert"
            >
              {error}
            </p>
          )}
          {children || <Outlet />}
        </main>
      </div>
    </div>
  );
}

export default AppShell;
