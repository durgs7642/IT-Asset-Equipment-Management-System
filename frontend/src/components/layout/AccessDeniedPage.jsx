import { ShieldAlert } from "lucide-react";
import { Link } from "react-router-dom";

function AccessDeniedPage() {
  return (
    <section
      className="grid max-w-[760px] justify-items-start gap-2 rounded-xl border border-border bg-card p-6 max-[520px]:p-[18px]"
      aria-labelledby="access-denied-title"
    >
      <ShieldAlert aria-hidden="true" className="size-5 text-destructive" />
      <h2 className="m-0 text-lg font-semibold text-foreground" id="access-denied-title">
        You don’t have access to this section
      </h2>
      <p className="m-0 text-sm leading-relaxed text-muted-foreground">
        Your account role does not allow access to this page.
      </p>
      <Link className="mt-2 text-sm font-semibold text-primary" to="/dashboard">
        Return to dashboard
      </Link>
    </section>
  );
}

export default AccessDeniedPage;
