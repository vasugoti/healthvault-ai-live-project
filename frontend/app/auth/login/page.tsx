"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { ShieldCheck, Eye, EyeOff, AlertCircle, ArrowRight, Mail, Lock } from "lucide-react";
import AuthAside, { BrandMark } from "@/components/AuthAside";

export default function LoginPage() {
  const { login, user } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (user) router.replace("/dashboard");
  }, [user, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(email, password);
      router.replace("/dashboard");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-shell">
      <AuthAside
        title={<>Your health data,<br />finally organized.</>}
        subtitle="Upload your lab reports and medical documents. HealthVault AI extracts, tracks, and explains your health data — grounded in your own records."
      />

      <main className="auth-main">
        <div className="auth-card">
          <div className="auth-mobile-brand"><BrandMark /></div>

          <h2>Welcome back</h2>
          <p className="sub">
            Don&apos;t have an account?{" "}
            <Link href="/auth/signup">Create one</Link>
          </p>

          {error && (
            <div className="alert alert-error" role="alert" style={{ marginBottom: "1.25rem", alignItems: "center" }}>
              <AlertCircle size={15} />
              {error}
            </div>
          )}

          <form id="login-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="label" htmlFor="email">Email address</label>
              <div className="input-icon">
                <Mail size={15} />
                <input
                  id="email"
                  className="input"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoFocus
                  autoComplete="email"
                />
              </div>
            </div>

            <div className="form-group">
              <label className="label" htmlFor="password">Password</label>
              <div className="input-icon" style={{ position: "relative" }}>
                <Lock size={15} />
                <input
                  id="password"
                  className="input"
                  type={showPass ? "text" : "password"}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                  style={{ paddingRight: "2.75rem" }}
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPass(!showPass)}
                  aria-label={showPass ? "Hide password" : "Show password"}
                >
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              id="login-submit"
              type="submit"
              className={`btn btn-primary btn-lg btn-block ${loading ? "is-loading" : ""}`}
              disabled={loading}
              style={{ marginTop: "0.5rem" }}
            >
              {loading ? "Signing in..." : (
                <>Sign in <ArrowRight size={16} /></>
              )}
            </button>
          </form>

          <p style={{ marginTop: "1.75rem", fontSize: "0.75rem", color: "var(--text-muted)", display: "flex", alignItems: "center", gap: "0.375rem", justifyContent: "center" }}>
            <ShieldCheck size={13} /> Your records are private to your account.
          </p>
        </div>
      </main>
    </div>
  );
}
