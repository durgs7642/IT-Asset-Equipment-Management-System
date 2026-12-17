import { ShieldAlert } from "lucide-react";
import { Link } from "react-router-dom";

function AccessDeniedPage() {
  return (
    <section className="access-denied" aria-labelledby="access-denied-title">
      <ShieldAlert aria-hidden="true" />
      <h2 id="access-denied-title">You don’t have access to this section</h2>
      <p>Your account role does not allow access to this page.</p>
      <Link to="/dashboard">Return to dashboard</Link>
    </section>
  );
}

export default AccessDeniedPage;
