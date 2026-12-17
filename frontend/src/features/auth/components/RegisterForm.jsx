import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const roleOptions = [
  {
    value: "ADMIN",
    name: "Administrator",
    description: "Manage users, departments, asset categories, permissions, and system settings.",
    selectable: false,
  },
  {
    value: "IT_MANAGER",
    name: "IT Manager",
    description: "Manage the complete asset inventory, approve allocation requests, and monitor asset status.",
    selectable: false,
  },
  {
    value: "IT_SUPPORT",
    name: "IT Support Staff",
    description: "Handle asset assignments, maintenance requests, repairs, and equipment returns.",
    selectable: false,
  },
  {
    value: "EMPLOYEE",
    name: "Employee",
    description: "View assigned assets, submit equipment requests, and report technical issues.",
    selectable: true,
  },
];

function RegisterForm({ error, submitting, onSubmit, onShowLogin }) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState("EMPLOYEE");

  async function handleSubmit(event) {
    event.preventDefault();
    const registered = await onSubmit(fullName, email, password, role);

    if (registered) {
      setPassword("");
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card" aria-labelledby="register-title">
        
        <p className="auth-eyebrow">IT ASSET MANAGEMENT</p>
        <h1 id="register-title">Create your account</h1>
        <p className="auth-description">Register to access the IT asset management system.</p>

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="auth-field">
            <Label htmlFor="full-name">Full name</Label>
            <Input
              id="full-name"
              type="text"
              autoComplete="name"
              placeholder="Your full name"
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              maxLength={160}
              required
            />
          </div>

          <div className="auth-field">
            <Label htmlFor="register-email">Work email</Label>
            <Input
              id="register-email"
              type="email"
              autoComplete="email"
              placeholder="you@company.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              maxLength={254}
              required
            />
          </div>

          <div className="auth-field">
            <Label htmlFor="register-password">Password</Label>
            <div className="password-input-wrap">
              <Input
                id="register-password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                placeholder="At least 8 characters"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                minLength={8}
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

          <fieldset className="auth-role-field">
            <legend className="auth-role-legend">Choose your role</legend>
            <p className="auth-role-help">
              Elevated roles are assigned by an administrator after registration.
            </p>
            <div className="auth-role-options">
              {roleOptions.map((option) => (
                <label
                  className={`auth-role-option${option.selectable ? "" : " is-disabled"}`}
                  htmlFor={`role-${option.value}`}
                  key={option.value}
                >
                  <input
                    id={`role-${option.value}`}
                    type="radio"
                    name="role"
                    value={option.value}
                    checked={role === option.value}
                    disabled={!option.selectable}
                    onChange={() => setRole(option.value)}
                  />
                  <span className="auth-role-copy">
                    <span className="auth-role-name">{option.name}</span>
                    <span className="auth-role-description">{option.description}</span>
                    {!option.selectable && (
                      <span className="auth-role-restriction">Admin assignment required</span>
                    )}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          {error && <p className="auth-error" role="alert">{error}</p>}

          <Button className="auth-submit" type="submit" disabled={submitting}>
            {submitting ? "Creating account..." : "Create account"}
          </Button>
        </form>

        <p className="auth-help">
          Already have an account?{" "}
          <button className="auth-mode-switch" type="button" onClick={onShowLogin}>
            Sign in
          </button>
        </p>
      </section>
    </main>
  );
}

export default RegisterForm;
