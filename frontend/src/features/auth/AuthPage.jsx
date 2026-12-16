import { useAuth } from "./useAuth";
import LoginForm from "./components/LoginForm";
import SignedInPanel from "./components/SignedInPanel";
import "./auth.css";

function AuthPage() {
  const { user, loading, submitting, error, login, logout } = useAuth();

  if (loading) {
    return (
      <main className="auth-page" aria-busy="true">
        <p className="auth-loading">Checking your session...</p>
      </main>
    );
  }

  if (user) {
    return (
      <SignedInPanel
        user={user}
        error={error}
        onSignOut={logout}
      />
    );
  }

  return (
    <LoginForm
      error={error}
      submitting={submitting}
      onSubmit={login}
    />
  );
}

export default AuthPage;
