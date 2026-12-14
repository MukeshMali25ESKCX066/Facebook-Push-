import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../auth-context";
import LegacyAuthLayout from "../components/LegacyAuthLayout";
import { login } from "../services/authService";
import "../Auth.css";

export default function Login() {
  const { acceptAuth } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleLogin = async (event) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const result = await login(email.trim().toLowerCase(), password);
      acceptAuth(result);
      window.location.assign("/legacy.html#dashboard");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <LegacyAuthLayout>
      <div className="legacy-auth-heading">
        <h1>Welcome back</h1>
        <p>Login to continue to your PageCrew dashboard.</p>
      </div>
      <form onSubmit={handleLogin} className="legacy-auth-form">
        <div className="legacy-auth-field">
          <label htmlFor="login-email">Email address</label>
          <input
            id="login-email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
        </div>
        <div className="legacy-auth-field">
          <label htmlFor="login-password">Password</label>
          <input
            id="login-password"
            type="password"
            autoComplete="current-password"
            placeholder="Enter your password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
        </div>
        {error && <p className="legacy-auth-error" role="alert">{error}</p>}
        <button type="submit" className="legacy-auth-submit" disabled={submitting}>
          {submitting ? "Signing in…" : "Login to PageCrew"}
        </button>
      </form>
      <p className="legacy-auth-switch">
        Don&apos;t have an account? <Link to="/signup">Create your account</Link>
      </p>
      {["localhost", "127.0.0.1"].includes(window.location.hostname) && (
        <p className="legacy-auth-helper">
          Local sign-in uses accounts registered on this server. Production accounts require the production database.
        </p>
      )}
    </LegacyAuthLayout>
  );
}
