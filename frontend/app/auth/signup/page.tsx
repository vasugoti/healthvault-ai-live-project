"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { AlertCircle, ArrowRight, Plus, X, Check } from "lucide-react";
import AuthAside, { BrandMark } from "@/components/AuthAside";

type Step = "account" | "profile";

export default function SignupPage() {
  const { signup } = useAuth();
  const router = useRouter();
  const [step, setStep] = useState<Step>("account");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Account fields
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");

  // Profile fields
  const [dob, setDob] = useState("");
  const [sex, setSex] = useState("");
  const [condition, setCondition] = useState("");
  const [conditions, setConditions] = useState<string[]>([]);

  const addCondition = () => {
    if (condition.trim() && !conditions.includes(condition.trim())) {
      setConditions([...conditions, condition.trim()]);
      setCondition("");
    }
  };

  const handleAccountNext = (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 8) {
      setError("Password must be at least 8 characters");
      return;
    }
    setError("");
    setStep("profile");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      await signup({
        email,
        password,
        full_name: fullName,
        date_of_birth: dob || undefined,
        sex: sex || undefined,
        user_entered_conditions: conditions,
      });
      router.replace("/dashboard");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Signup failed");
      setLoading(false);
    }
  };

  const steps: Step[] = ["account", "profile"];
  const stepIndex = steps.indexOf(step);

  return (
    <div className="auth-shell">
      <AuthAside
        title={<>One secure home for<br />every health record.</>}
        subtitle="Create your private vault in under a minute. Upload reports, verify extracted values, and watch your health history take shape."
      />

      <main className="auth-main">
        <div className="auth-card">
          <div className="auth-mobile-brand"><BrandMark /></div>

        {/* Step indicator */}
        <div style={{ display: "flex", alignItems: "center", gap: "0.625rem", marginBottom: "1.75rem" }}>
          {steps.map((s, i) => {
            const done = i < stepIndex;
            const current = i === stepIndex;
            return (
              <div key={s} style={{ display: "flex", alignItems: "center", gap: "0.5rem", flex: i < steps.length - 1 ? 1 : "none" }}>
                <div style={{
                  width: "26px", height: "26px", borderRadius: "50%",
                  background: done || current ? "var(--primary)" : "var(--color-neutral-100)",
                  border: done || current ? "1px solid var(--primary)" : "1px solid var(--border-color)",
                  color: done || current ? "white" : "var(--text-muted)",
                  boxShadow: current ? "0 0 0 4px var(--secondary)" : "none",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: "0.72rem", fontWeight: 700, flexShrink: 0,
                  transition: "all 0.25s",
                }}>{done ? <Check size={13} strokeWidth={3} /> : i + 1}</div>
                <span style={{ fontSize: "0.8125rem", fontWeight: 600, color: current ? "var(--text-primary)" : "var(--text-muted)", whiteSpace: "nowrap" }}>
                  {s === "account" ? "Account" : "Health profile"}
                </span>
                {i < steps.length - 1 && (
                  <div style={{ flex: 1, height: 2, borderRadius: 2, background: "var(--border-color)", overflow: "hidden" }}>
                    <div style={{ height: "100%", width: done ? "100%" : "0%", background: "var(--primary)", transition: "width 0.35s cubic-bezier(0.22,1,0.36,1)" }} />
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {error && (
          <div className="alert alert-error" role="alert" style={{ marginBottom: "1.25rem", alignItems: "center" }}>
            <AlertCircle size={14} /> {error}
          </div>
        )}

        {step === "account" ? (
          <form id="signup-account-form" onSubmit={handleAccountNext} className="animate-fade-in">
            <h2 style={{ fontSize: "1.5rem", fontWeight: 700, letterSpacing: "-0.025em", margin: "0 0 0.25rem" }}>Create your account</h2>
            <p style={{ fontSize: "0.875rem", color: "var(--text-secondary)", marginBottom: "1.5rem" }}>
              Already have one?{" "}
              <Link href="/auth/login" className="auth-link">Sign in</Link>
            </p>
            <div className="form-group">
              <label className="label" htmlFor="fullName">Full name</label>
              <input id="fullName" className="input" placeholder="Jane Smith" value={fullName} onChange={(e) => setFullName(e.target.value)} required />
            </div>
            <div className="form-group">
              <label className="label" htmlFor="signupEmail">Email address</label>
              <input id="signupEmail" className="input" type="email" placeholder="jane@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>
            <div className="form-group">
              <label className="label" htmlFor="signupPassword">Password</label>
              <input id="signupPassword" className="input" type="password" placeholder="8+ characters" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8} autoComplete="new-password" />
              <div style={{ display: "flex", gap: 4, marginTop: 8 }} aria-hidden>
                {[0, 1, 2, 3].map((n) => (
                  <div key={n} style={{
                    flex: 1, height: 3, borderRadius: 3, transition: "background 0.25s",
                    background: passwordScore(password) > n
                      ? (passwordScore(password) <= 1 ? "var(--danger)" : passwordScore(password) <= 2 ? "var(--warning)" : "var(--success)")
                      : "var(--color-neutral-150)",
                  }} />
                ))}
              </div>
            </div>
            <button id="signup-next" type="submit" className="btn btn-primary btn-lg btn-block">
              Continue <ArrowRight size={16} />
            </button>
          </form>
        ) : (
          <form id="signup-profile-form" onSubmit={handleSubmit} className="animate-fade-in">
            <h2 style={{ fontSize: "1.5rem", fontWeight: 700, letterSpacing: "-0.025em", margin: "0 0 0.25rem" }}>Health profile</h2>
            <p style={{ fontSize: "0.8rem", color: "var(--text-secondary)", marginBottom: "1.5rem", lineHeight: 1.5 }}>
              Optional but helps personalize your experience. All fields are user-entered — not diagnosed by HealthVault AI.
            </p>
            <div className="form-group">
              <label className="label" htmlFor="dob">Date of birth</label>
              <input id="dob" className="input" type="date" value={dob} onChange={(e) => setDob(e.target.value)} />
            </div>
            <div className="form-group">
              <label className="label" htmlFor="sex">Biological sex</label>
              <select id="sex" className="input" value={sex} onChange={(e) => setSex(e.target.value)}>
                <option value="">Prefer not to say</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div className="form-group">
              <label className="label" htmlFor="condition">
                Conditions you manage <span style={{ color: "var(--text-muted)", fontWeight: 400 }}>(as entered by you, not diagnosed)</span>
              </label>
              <div style={{ display: "flex", gap: "0.5rem" }}>
                <input
                  id="condition" className="input" placeholder="e.g. Diabetes, Hypertension"
                  value={condition} onChange={(e) => setCondition(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addCondition(); }}}
                />
                <button type="button" className="btn btn-secondary" onClick={addCondition} aria-label="Add condition"><Plus size={16} /></button>
              </div>
              {conditions.length > 0 && (
                <div style={{ display: "flex", flexWrap: "wrap", gap: "0.375rem", marginTop: "0.5rem" }}>
                  {conditions.map((c) => (
                    <span key={c} className="badge badge-info" style={{ gap: "0.35rem" }}>
                      {c}
                      <button type="button" aria-label={`Remove ${c}`} onClick={() => setConditions(conditions.filter((x) => x !== c))} style={{ background: "none", border: "none", cursor: "pointer", display: "flex", padding: 0, color: "inherit" }}>
                        <X size={10} />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>
            <div style={{ display: "flex", gap: "0.75rem" }}>
              <button type="button" className="btn btn-secondary" onClick={() => setStep("account")} style={{ flex: 1 }}>Back</button>
              <button id="signup-submit" type="submit" className={`btn btn-primary ${loading ? "is-loading" : ""}`} disabled={loading} style={{ flex: 2 }}>
                {loading ? "Creating account..." : "Create account"}
              </button>
            </div>
          </form>
        )}
        </div>
      </main>
    </div>
  );
}

function passwordScore(pw: string) {
  let score = 0;
  if (pw.length >= 8) score++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++;
  if (/\d/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw) || pw.length >= 14) score++;
  return pw ? Math.max(score, 1) : 0;
}
