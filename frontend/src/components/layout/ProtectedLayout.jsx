import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "@/features/auth/hooks/useAuth";
import AppShell from "./AppShell";

function ProtectedLayout() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center gap-3 text-sm text-muted-foreground" aria-busy="true">
        <span
          className="size-4 animate-spin rounded-full border-2 border-border border-t-primary motion-reduce:animate-none"
          aria-hidden="true"
        />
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
