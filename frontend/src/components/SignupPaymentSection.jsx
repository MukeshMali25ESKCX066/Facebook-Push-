import { useCallback, useEffect, useState } from "react";
import {
  getPaymentStatus,
  submitDemoPlan,
  submitPaymentProof
} from "../services/authService";

export default function SignupPaymentSection({ onPaymentSubmitted }) {
  const [payment, setPayment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [notice, setNotice] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const loadPaymentStatus = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      setPayment(await getPaymentStatus());
    } catch (requestError) {
      setLoadError(requestError.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    getPaymentStatus()
      .then((result) => {
        if (active) setPayment(result);
      })
      .catch((requestError) => {
        if (active) setLoadError(requestError.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleDemoSubmit = async () => {
    setSubmitError("");
    setNotice("");
    setSubmitting(true);
    try {
      const result = await submitDemoPlan();
      setPayment((current) => current && ({
        ...current,
        paymentStatus: result.user.paymentStatus || "not_required"
      }));
      onPaymentSubmitted?.(result.user);
    } catch (requestError) {
      setSubmitError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handlePaymentSubmit = async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    setSubmitError("");
    setNotice("");
    setSubmitting(true);
    try {
      const result = await submitPaymentProof(new FormData(form));
      setPayment((current) => current && ({
        ...current,
        paymentStatus: result.user.paymentStatus || "pending",
        paymentReference: result.user.paymentReference || "",
        paymentPayerName: result.user.paymentPayerName || ""
      }));
      form.reset();
      onPaymentSubmitted?.(result.user);
    } catch (requestError) {
      setSubmitError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <section className="signup-payment"><p role="status">Loading your selected plan and payment details…</p></section>;
  }
  if (loadError) {
    return (
      <section className="signup-payment">
        <p className="signup-payment-error" role="alert">{loadError}</p>
        <button type="button" className="auth-submit" onClick={() => loadPaymentStatus()}>Retry</button>
      </section>
    );
  }
  if (!payment?.plan) {
    return (
      <section className="signup-payment">
        <p className="signup-payment-error" role="alert">Your selected plan details could not be loaded.</p>
        <button type="button" className="auth-submit" onClick={() => loadPaymentStatus()}>Retry</button>
      </section>
    );
  }

  const plan = payment.plan;
  const price = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  }).format(plan.price);

  return (
    <section className="signup-payment" aria-labelledby="signup-payment-title">
      <h2 id="signup-payment-title">Your selected plan</h2>
      <div className="signup-payment-plan">
        <strong>{plan.name}</strong>
        <span>{plan.price > 0 ? `${price} ${plan.period}` : plan.period}</span>
        <p>{plan.summary}</p>
        <ul className="signup-payment-features">
          {plan.features.map((feature) => <li key={feature}>{feature}</li>)}
        </ul>
      </div>
      {notice && <p className="signup-payment-status" role="status">{notice}</p>}
      {submitError && <p className="signup-payment-error" role="alert">{submitError}</p>}

      {plan.price <= 0 ? (
        payment.paymentStatus === "not_required" ? (
          <p className="signup-payment-status" role="status">Your Demo plan has been submitted for review.</p>
        ) : (
          <button type="button" className="auth-submit" disabled={submitting} onClick={handleDemoSubmit}>
            {submitting ? "Submitting…" : "Continue with Demo"}
          </button>
        )
      ) : payment.paymentStatus === "pending" ? (
        <p className="signup-payment-status" role="status">
          Your payment proof is awaiting Super Admin review.
        </p>
      ) : payment.qrConfigured ? (
        <>
          <p>Scan the QR code to pay, then submit the transaction details and payment screenshot.</p>
          <img className="signup-payment-qr" src="/api/auth/payment/qr" alt="Super Admin's PageCrew payment QR code" />
          <form className="signup-payment-form" onSubmit={handlePaymentSubmit}>
            <label>
              Payer name
              <input name="payerName" type="text" autoComplete="name" minLength={2} maxLength={150} required />
            </label>
            <label>
              Transaction reference
              <input name="reference" type="text" minLength={6} maxLength={100} required />
            </label>
            <label>
              Payment screenshot
              <input name="screenshot" type="file" accept="image/*" required />
            </label>
            <button type="submit" className="auth-submit" disabled={submitting}>
              {submitting ? "Submitting…" : "Submit payment proof"}
            </button>
          </form>
        </>
      ) : (
        <p role="status">
          The Super Admin has not uploaded a payment QR code yet. Try again later.
          <button type="button" className="auth-submit" onClick={() => loadPaymentStatus()}>Check again</button>
        </p>
      )}
    </section>
  );
}
