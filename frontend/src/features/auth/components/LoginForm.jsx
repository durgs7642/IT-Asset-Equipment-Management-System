import { useState } from "react";
import { Eye, EyeOff, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

function LoginForm({ error, notice, submitting, onSubmit, onShowRegistration }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    const signedIn = await onSubmit(email, password);

    if (signedIn) {
      setPassword("");
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card" aria-labelledby="login-title">
        <div className="auth-brand-mark"><ShieldCheck aria-hidden="true" /></div>
        <p className="auth-eyebrow">IT ASSET MANAGEMENT</p>
        <h1 id="login-title">Welcome back</h1>
        <p className="auth-description">Sign in with your work account to continue.</p>
        {notice && <p className="auth-success" role="status">{notice}</p>}

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="auth-field">
            <Label htmlFor="email">Work email</Label>
            <Input
              id="email"
              type="email"
              autoComplete="username"
              placeholder="you@company.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </div>

          <div className="auth-field">
            <Label htmlFor="password">Password</Label>
            <div className="password-input-wrap">
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                placeholder="Enter your password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
              />
              <button
                className="password-visibility"
                type="button"
                aria-label={showPassword ? "Hide password" : "Show password"}
                aria-pressed={showPassword}
                onClick={() => setShowPassword((visible) => !visible)}
              >
                {showPassword
                  ? <EyeOff aria-hidden="true" />
                  : <Eye aria-hidden="true" />}
              </button>
            </div>
          </div>

          {error && <p className="auth-error" role="alert">{error}</p>}

          <Button className="auth-submit" type="submit" disabled={submitting}>
            {submitting ? "Signing in..." : "Sign in"}
          </Button>
        </form>

        <p className="auth-help">
          Don&apos;t have an account?{" "}
          <button className="auth-mode-switch" type="button" onClick={onShowRegistration}>
            Sign up
          </button>
        </p>
      </section>
    </main>
  );
}

export default LoginForm;
