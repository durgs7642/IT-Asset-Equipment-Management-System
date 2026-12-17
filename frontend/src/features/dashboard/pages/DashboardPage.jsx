import { useAuth } from "@/features/auth/hooks/useAuth";
import { getRoleName } from "@/components/layout/navigation";

function DashboardPage() {
  const { user } = useAuth();

  return (
    <div className="dashboard-page">
      <header className="dashboard-intro">
        <p className="dashboard-eyebrow">{getRoleName(user.roles)} workspace</p>
        <h2>Welcome back, {user.fullName}</h2>
        <p>Your IT asset workspace is ready. Choose a section from the navigation to get started.</p>
      </header>

      <section className="dashboard-ready-card" aria-labelledby="dashboard-ready-title">
        <div>
          <p className="dashboard-card-eyebrow">Workspace overview</p>
          <h3 id="dashboard-ready-title">Your workspace is set up</h3>
          <p>
            Navigation is tailored to your role. Asset, allocation, request, and
            maintenance screens will appear here as those modules are built.
          </p>
        </div>
      </section>
    </div>
  );
}

export default DashboardPage;
