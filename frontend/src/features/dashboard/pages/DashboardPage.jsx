import { useAuth } from "@/features/auth/hooks/useAuth";
import { getRoleName } from "@/components/layout/navigation";

function DashboardPage() {
  const { user } = useAuth();

  return (
    <div>
      <header className="mb-7">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          {getRoleName(user.roles)} workspace
        </p>
        <h2 className="m-0 text-[clamp(24px,3vw,30px)] font-bold leading-tight tracking-tight text-foreground">
          Welcome back, {user.fullName}
        </h2>
        <p className="mb-0 mt-2.5 max-w-[620px] text-sm leading-relaxed text-muted-foreground">
          Your IT asset workspace is ready. Choose a section from the navigation to get started.
        </p>
      </header>

      <section
        className="max-w-[760px] rounded-xl border border-border bg-card p-6 shadow-sm"
        aria-labelledby="dashboard-ready-title"
      >
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Workspace overview
          </p>
          <h3 className="m-0 text-lg font-semibold text-foreground" id="dashboard-ready-title">
            Your workspace is set up
          </h3>
          <p className="mb-0 mt-2 max-w-[600px] text-sm leading-relaxed text-muted-foreground">
            Navigation is tailored to your role. Asset, allocation, request, and
            maintenance screens will appear here as those modules are built.
          </p>
        </div>
      </section>
    </div>
  );
}

export default DashboardPage;
