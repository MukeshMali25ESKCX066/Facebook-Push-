import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../auth-context";
import LegacyAuthLayout from "../components/LegacyAuthLayout";
import {
  adminLogin,
  verifyAdminLogin
} from "../services/authService";
import "../Auth.css";

export default function SuperAdmin() {
  const { user, loading } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [challengeToken, setChallengeToken] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user?.role === "admin") window.location.replace("/legacy.html#dashboard");
  }, [user]);

  if (loading) {
    return <main className="auth-page"><p role="status">Checking your PageCrew session…</p></main>;
  }
  if (user?.role === "admin") {
    return <main className="auth-page"><p role="status">Opening the PageCrew admin dashboard…</p></main>;
  }

  const handleLogin = async (event) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const result = await adminLogin(email.trim().toLowerCase(), password);
      if (result.requiresTotp) {
        setChallengeToken(result.challengeToken);
      } else {
        window.location.assign("/legacy.html#dashboard");
      }
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerify = async (event) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await verifyAdminLogin(challengeToken, code.trim());
      window.location.assign("/legacy.html#dashboard");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <LegacyAuthLayout variant="admin">
      <div className="legacy-auth-heading legacy-auth-heading--admin">
        <h1>{challengeToken ? "Verify your account" : "Super admin login"}</h1>
        <p>
          {challengeToken
            ? "Enter the code from your authenticator app."
            : "Sign in to review PageCrew account registrations."}
        </p>
      </div>
      <form
        onSubmit={challengeToken ? handleVerify : handleLogin}
        className="legacy-auth-form"
      >
        {!challengeToken ? (
          <>
            <div className="legacy-auth-field">
              <label htmlFor="admin-email">Email address</label>
              <input
                id="admin-email"
                type="email"
                autoComplete="username"
                placeholder="you@example.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </div>
            <div className="legacy-auth-field">
              <label htmlFor="admin-password">Password</label>
              <input
                id="admin-password"
                type="password"
                autoComplete="current-password"
                placeholder="Enter your password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
              />
            </div>
          </>
        ) : (
          <div className="legacy-auth-field">
            <label htmlFor="admin-code">Authenticator code</label>
            <input
              id="admin-code"
              inputMode="numeric"
              autoComplete="one-time-code"
              placeholder="6-digit code"
              value={code}
              onChange={(event) => setCode(event.target.value)}
              required
            />
          </div>
        )}
        {error && <p className="legacy-auth-error" role="alert">{error}</p>}
        <button type="submit" className="legacy-auth-submit" disabled={submitting}>
          {submitting
            ? "Verifying…"
            : challengeToken
              ? "Verify code"
              : "Super Admin Login"}
        </button>
      </form>
      <p className="legacy-auth-switch">
        Not a super admin? <Link to="/login">User login</Link>
      </p>
    </LegacyAuthLayout>
  );
}
