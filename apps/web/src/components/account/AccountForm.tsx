"use client";

import { ArrowRight, Eye, EyeOff, Github } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

type Mode = "login" | "signup" | "forgot" | "reset" | "account";
type Status = { text: string; error: boolean };

const loginErrors: Record<string, string> = {
  INVALID_EMAIL_OR_PASSWORD: "The email or password is incorrect.",
  EMAIL_NOT_VERIFIED: "Verify your email before signing in. Check your inbox, including spam.",
  INVALID_TOKEN: "This link has expired or already been used. Request a fresh one.",
  PASSWORD_TOO_SHORT: "Use at least 12 characters.",
};

function GoogleMark() {
  return (
    <svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true">
      <path fill="#4285F4" d="M22 12.2c0-.7-.1-1.5-.2-2.2H12v4.2h5.6a4.8 4.8 0 0 1-2.1 3.1v2.8h3.4c2-1.8 3.1-4.6 3.1-7.9Z" />
      <path fill="#34A853" d="M12 22c2.8 0 5.2-.9 6.9-2.5l-3.4-2.8c-.9.6-2.1 1-3.5 1a6 6 0 0 1-5.6-4.1H2.9v2.9A10 10 0 0 0 12 22Z" />
      <path fill="#FBBC05" d="M6.4 13.6a6 6 0 0 1 0-3.2V7.5H2.9a10 10 0 0 0 0 9l3.5-2.9Z" />
      <path fill="#EA4335" d="M12 6.3c1.6 0 2.9.5 4 1.6L19 5a10 10 0 0 0-7-3 10 10 0 0 0-9.1 5.5l3.5 2.9A6 6 0 0 1 12 6.3Z" />
    </svg>
  );
}

export default function AccountForm({ mode, initialStatus, token }: {
  mode: Mode;
  initialStatus?: Status;
  token?: string;
}) {
  const router = useRouter();
  const [revealed, setRevealed] = useState(false);
  const [pending, setPending] = useState<string | null>(null);
  const [status, setStatus] = useState(initialStatus);
  const signup = mode === "signup";
  const entry = mode === "login" || signup;
  const hasPassword = entry || mode === "reset";

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void submitAccount(event.currentTarget, "email");
  }

  async function submitAccount(form: HTMLFormElement | null, submitter: "email" | "google" | "github") {
    if (pending || !form) return;
    const fields = new FormData(form);
    const social = submitter === "google" || submitter === "github";
    const eligibility = { ageAttested: fields.get("age") === "on", termsAccepted: fields.get("terms") === "on" };
    if (signup && (!eligibility.ageAttested || !eligibility.termsAccepted)) {
      setStatus({ text: "Confirm you are 18 or older and accept the Terms & Conditions.", error: true });
      return;
    }
    const credential = { email: fields.get("email"), password: fields.get("password") };
    const action = social ? "sign-in/social"
      : { login: "sign-in/email", signup: "sign-up/email", forgot: "request-password-reset", reset: "reset-password", account: "sign-out" }[mode];
    const body = social ? { provider: submitter, requestSignUp: signup, ...eligibility }
      : mode === "reset" ? { token, newPassword: credential.password } : { ...credential, ...eligibility };
    setPending(submitter);
    setStatus(undefined);
    try {
      const response = await fetch(`/api/auth/${action}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const result = await response.json();
      if (!response.ok) {
        setStatus({ error: true, text: loginErrors[result.code] || (response.status === 429
          ? "Too many attempts. Wait a moment and try again."
          : response.status === 503 ? result.message
            : response.status >= 500 ? "Account services are temporarily unavailable. Try again shortly."
              : mode === "login" ? "The email or password is incorrect."
                : "The request could not be completed. Check your information and try again.") });
        return;
      }
      if (social && typeof result.url === "string") {
        window.location.assign(result.url);
        return;
      }
      if (mode === "login") {
        router.replace("/account");
        router.refresh();
      } else if (mode === "account") {
        router.replace("/login");
        router.refresh();
      } else if (mode === "reset") {
        router.replace("/login?reset=1");
      } else {
        setStatus({
          error: false,
          text: mode === "signup" ? "Check your inbox for a verification link. Open it before signing in."
            : "If the address has an account, a password reset link will arrive shortly.",
        });
      }
    } catch {
      setStatus({ text: "Account services could not be reached. Try again shortly.", error: true });
    } finally {
      setPending(null);
    }
  }

  return (
    <form className="account-form" onSubmit={submit} aria-busy={Boolean(pending)}>
      {signup && (
        <fieldset className="account-eligibility">
          <legend>Account eligibility</legend>
          <label><input type="checkbox" name="age" required /><span>I am 18 or older</span></label>
          <div className="account-terms">
            <input type="checkbox" name="terms" id="accept-terms" required />
            <span><label htmlFor="accept-terms">I accept the Terms &amp; Conditions.</label> <Link href="/terms" target="_blank">Read terms</Link></span>
          </div>
        </fieldset>
      )}
      {entry && (
        <>
          <div className="account-providers">
            <button className="account-secondary" type="button" onClick={(event) => void submitAccount(event.currentTarget.form, "google")} aria-disabled={Boolean(pending)}>
              <GoogleMark />{pending === "google" ? "Connecting to Google…" : <span><span className="account-provider-prefix">Continue with </span>Google</span>}
            </button>
            <button className="account-secondary" type="button" onClick={(event) => void submitAccount(event.currentTarget.form, "github")} aria-disabled={Boolean(pending)}>
              <Github size={17} aria-hidden="true" />{pending === "github" ? "Connecting to GitHub…" : <span><span className="account-provider-prefix">Continue with </span>GitHub</span>}
            </button>
          </div>
          <p className="account-divider">Email and password</p>
        </>
      )}
      {(entry || mode === "forgot") && (
        <label className="account-field">
          <span>Email address</span>
          <input type="email" name="email" autoComplete={mode === "forgot" ? "email" : "username"} required maxLength={254} />
        </label>
      )}
      {hasPassword && (
        <div className="account-field">
          <label htmlFor="account-password">{mode === "reset" ? "New password" : "Password"}</label>
          <div className="account-password">
            <input type={revealed ? "text" : "password"} name="password" id="account-password" required
              minLength={mode === "login" ? undefined : 12} maxLength={128}
              autoComplete={mode === "login" ? "current-password" : "new-password"} />
            <button type="button" className="account-reveal" onClick={() => setRevealed((current) => !current)}
              aria-label={revealed ? "Hide password" : "Show password"}>
              {revealed ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          {(signup || mode === "reset") && <small>Use at least 12 characters.</small>}
        </div>
      )}
      {mode === "login" && <Link className="account-forgot" href="/forgot-password">Forgot password?</Link>}
      <button type="submit" className="primary-action account-submit" aria-disabled={Boolean(pending)}>
        {pending === "email" ? "Please wait…" : { login: "Sign in", signup: "Create account", forgot: "Send reset link", reset: "Set new password", account: "Sign out" }[mode]}
        <ArrowRight size={16} aria-hidden="true" />
      </button>
      <div className="account-feedback" aria-live="polite" aria-atomic="true">
        {status && <p data-error={status.error}>{status.text}</p>}
      </div>
      {entry && <p className="account-switch">{signup ? "Already have an account? " : "New to OriginTrace? "}
        <Link href={signup ? "/login" : "/signup"}>{signup ? "Sign in" : "Create an account"}</Link>
      </p>}
    </form>
  );
}
