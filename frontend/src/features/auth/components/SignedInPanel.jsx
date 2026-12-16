import { LogOut, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";

function SignedInPanel({ user, error, onSignOut }) {
  return (
    <main className="auth-page">
      <section className="auth-card session-card" aria-labelledby="session-title">
        <div className="auth-brand-mark"><ShieldCheck aria-hidden="true" /></div>
        <p className="auth-eyebrow">IT ASSET MANAGEMENT</p>
        <h1 id="session-title">You’re signed in</h1>
        <p className="auth-description">Your account is authenticated.</p>
        <div className="session-user">
          <span className="session-avatar" aria-hidden="true">
            {user.fullName?.charAt(0)?.toUpperCase() || user.email.charAt(0).toUpperCase()}
          </span>
          <div>
            <p className="session-name">{user.fullName}</p>
            <p className="session-email">{user.email}</p>
          </div>
        </div>
        {error && <p className="auth-error" role="alert">{error}</p>}
        <Button className="auth-submit" onClick={onSignOut}>
          <LogOut aria-hidden="true" />
          Sign out
        </Button>
      </section>
    </main>
  );
}

export default SignedInPanel;
