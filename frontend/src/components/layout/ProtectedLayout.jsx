import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "@/features/auth/hooks/useAuth";
import AppShell from "./AppShell";

function ProtectedLayout() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <main className="app-loading" aria-busy="true">
        <span className="app-loading-indicator" aria-hidden="true" />
        <p>Loading your workspace...</p>
      </main>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return (
    <AppShell>
      <Outlet />
    </AppShell>
  );
}

export default ProtectedLayout;
