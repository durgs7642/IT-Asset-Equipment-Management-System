import { useState } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import LoginForm from "../components/LoginForm";
import RegisterForm from "../components/RegisterForm";
import "../auth.css";

function AuthPage() {
  const [showRegistration, setShowRegistration] = useState(false);
  const { user, loading, submitting, error, notice, login, register } = useAuth();

  async function handleRegistration(fullName, email, password, role) {
    const registered = await register(fullName, email, password, role);
    
    if (registered) {
      setShowRegistration(false);
    }

    return registered;
  }

  if (loading) {
    return (
      <main className="auth-page" aria-busy="true">
        <p className="auth-loading">Checking your session...</p>
      </main>
    );
  }

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  if (showRegistration) {
    return (
      <RegisterForm
        error={error}
        submitting={submitting}
        onSubmit={handleRegistration}
        onShowLogin={() => setShowRegistration(false)}
      />
    );
  }

  return (
    <LoginForm
      error={error}
      submitting={submitting}
      notice={notice}
      onSubmit={login}
      onShowRegistration={() => setShowRegistration(true)}
    />
  );
}

export default AuthPage;
