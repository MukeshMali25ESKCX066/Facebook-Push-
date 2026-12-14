import { useEffect, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../auth-context";
import LegacyAuthLayout from "../components/LegacyAuthLayout";
import { getPaymentPlans, register } from "../services/authService";
import "../Auth.css";

export default function Signup() {
  const navigate = useNavigate();
  const { acceptAuth, loading: authLoading, user } = useAuth();
  const selectedPlanId = new URLSearchParams(window.location.search).get("plan") || "";
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [planLoading, setPlanLoading] = useState(Boolean(selectedPlanId));
  const [planError, setPlanError] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [country, setCountry] = useState("");
  const [accountType, setAccountType] = useState("");
  const [company, setCompany] = useState("");
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!user) return;
    if (user.role === "admin") {
      navigate("/suuperadmin", { replace: true });
      return;
    }
    if (user.status === "approved" || user.isApproved || user.approved) {
      navigate("/dashboard", { replace: true });
      return;
    }
    navigate("/approval-pending", { replace: true });
  }, [navigate, user]);

  useEffect(() => {
    if (!selectedPlanId) return undefined;
    let active = true;
    getPaymentPlans()
      .then((plans) => {
        const plan = plans.find((item) => item.id === selectedPlanId);
        if (active && !plan) setPlanError("The selected plan is no longer available.");
        if (active && plan) setSelectedPlan(plan);
      })
      .catch((requestError) => {
        if (active) setPlanError(requestError.message);
      })
      .finally(() => {
        if (active) setPlanLoading(false);
      });
    return () => {
      active = false;
    };
  }, [selectedPlanId]);

  const handleSignup = async (event) => {
    event.preventDefault();
    setError("");
    if (selectedPlanId && !selectedPlan) {
      setError(planError || "Could not load the selected plan. Please try again.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    setSubmitting(true);
    try {
      const result = await register({
        fullName: name.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim(),
        password,
        planId: selectedPlan?.id || "",
        country,
        accountType,
        company: company.trim(),
        termsAccepted
      });
      acceptAuth(result);
      navigate("/approval-pending", { replace: true });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (authLoading) {
    return <LegacyAuthLayout variant="signup"><p role="status">Checking your account…</p></LegacyAuthLayout>;
  }
  if (user?.status === "pending") return <Navigate to="/approval-pending" replace />;

  return (
    <LegacyAuthLayout variant="signup">
      <div className="legacy-auth-heading legacy-auth-heading--signup">
        <h1>Create your account</h1>
        <p>
          {selectedPlan
            ? "Enter your details to continue with the selected plan."
            : "Enter your details to submit your account for Super Admin approval."}
        </p>
      </div>
      <>
        {selectedPlanId && (
            <section className="legacy-auth-selected-plan" aria-live="polite">
              {planLoading && <p role="status">Loading selected plan…</p>}
              {planError && <p className="legacy-auth-error" role="alert">{planError}</p>}
              {selectedPlan && (
                <>
                  <span>Selected PageCrew plan</span>
                  <strong>{selectedPlan.name}</strong>
                  <b>
                    {selectedPlan.price > 0
                      ? `₹${selectedPlan.price.toLocaleString("en-IN")} ${selectedPlan.period}`
                      : selectedPlan.period}
                  </b>
                  <p>{selectedPlan.summary}</p>
                </>
              )}
            </section>
        )}
        <form onSubmit={handleSignup} className="legacy-auth-form legacy-auth-form--signup">
            <div className="legacy-auth-field">
              <label htmlFor="signup-name">Full name</label>
              <input
                id="signup-name"
                type="text"
                autoComplete="name"
                placeholder="Your full name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                required
                maxLength={150}
              />
            </div>
            <div className="legacy-auth-field">
              <label htmlFor="signup-email">Email address</label>
              <input
                id="signup-email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </div>
            <div className="legacy-auth-field">
              <label htmlFor="signup-phone">Mobile number</label>
              <input
                id="signup-phone"
                type="tel"
                autoComplete="tel"
                placeholder="+91 98765 43210"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                maxLength={30}
              />
            </div>
            <div className="legacy-auth-field">
              <label htmlFor="signup-country">Country</label>
              <select
                id="signup-country"
                value={country}
                onChange={(event) => setCountry(event.target.value)}
                required
              >
                <option value="" disabled>Select country</option>
                <option value="IN">India</option>
                <option value="US">United States</option>
                <option value="GB">United Kingdom</option>
                <option value="CA">Canada</option>
                <option value="AU">Australia</option>
                <option value="OT">Other</option>
              </select>
            </div>
            <div className="legacy-auth-field">
              <label htmlFor="signup-password">Password</label>
              <input
                id="signup-password"
                type="password"
                autoComplete="new-password"
                placeholder="Create a strong password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
                minLength={8}
              />
              <small className="legacy-auth-password-hint">
                8+ characters · uppercase · lowercase · number · special character
              </small>
            </div>
            <div className="legacy-auth-field">
              <label htmlFor="signup-confirm-password">Confirm password</label>
              <input
                id="signup-confirm-password"
                type="password"
                autoComplete="new-password"
                placeholder="Confirm your password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                required
                minLength={8}
              />
            </div>
            <div className="legacy-auth-field">
              <label htmlFor="signup-account-type">Account type</label>
              <select
                id="signup-account-type"
                value={accountType}
                onChange={(event) => setAccountType(event.target.value)}
                required
              >
                <option value="" disabled>Select account type</option>
                <option value="creator">Creator</option>
                <option value="business">Business</option>
                <option value="manager">Social Media Manager</option>
                <option value="agency">Agency</option>
              </select>
            </div>
            <div className="legacy-auth-field">
              <label htmlFor="signup-company">Company / brand name</label>
              <input
                id="signup-company"
                type="text"
                autoComplete="organization"
                placeholder="Your company or brand"
                value={company}
                onChange={(event) => setCompany(event.target.value)}
                maxLength={150}
              />
            </div>
            <label className="legacy-auth-terms">
              <input
                type="checkbox"
                checked={termsAccepted}
                onChange={(event) => setTermsAccepted(event.target.checked)}
                required
              />
              <span>
                I agree to the Terms of Service and <a href="/privacy.html">Privacy Policy</a>.
              </span>
            </label>
            {error && <p className="legacy-auth-error" role="alert">{error}</p>}
            <button
              type="submit"
              className="legacy-auth-submit"
              disabled={submitting || planLoading || authLoading || Boolean(selectedPlanId && !selectedPlan)}
            >
              {submitting
                ? "Creating account…"
                : "Create My PageCrew Account"}
            </button>
          </form>
          <p className="legacy-auth-switch">
            Already have an account? <Link to="/login">Login here</Link>
          </p>
          <p className="legacy-auth-helper">Super Admin review starts after you submit your registration.</p>
      </>
    </LegacyAuthLayout>
  );
}
