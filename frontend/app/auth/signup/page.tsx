"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowRight, Check, Plus, X } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { cn } from "@/lib/utils";
import AuthAside, { BrandMark } from "@/components/AuthAside";
import {
  Alert,
  AlertDescription,
  Badge,
  Button,
  Input,
  Label,
  PasswordInput,
  Select,
  Spinner,
} from "@/components/ui";

type Step = "account" | "profile";

function passwordScore(pw: string) {
  let score = 0;
  if (pw.length >= 8) score++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++;
  if (/\d/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw) || pw.length >= 14) score++;
  return pw ? Math.max(score, 1) : 0;
}

const STRENGTH_LABELS = ["", "Weak", "Fair", "Good", "Strong"] as const;

export default function SignupPage() {
  const { signup } = useAuth();
  const router = useRouter();
  const [step, setStep] = useState<Step>("account");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<{
    fullName?: string;
    email?: string;
    password?: string;
  }>({});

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
    const nextErrors: { fullName?: string; email?: string; password?: string } = {};

    if (!fullName.trim()) {
      nextErrors.fullName = "Enter your full name.";
    }
    if (!email.trim()) {
      nextErrors.email = "Enter your email address.";
    }
    if (password.length < 8) {
      nextErrors.password = "Password must be at least 8 characters.";
    }

    if (nextErrors.fullName || nextErrors.email || nextErrors.password) {
      setFieldErrors(nextErrors);
      if (nextErrors.password && !nextErrors.fullName && !nextErrors.email) {
        setError("Password must be at least 8 characters");
      } else {
        setError("");
      }
      return;
    }

    setFieldErrors({});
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
  const score = passwordScore(password);

  return (
    <div className="flex min-h-screen bg-surface text-foreground">
      <AuthAside
        title="Your health records, organized and understood."
        subtitle="Create your private vault in under a minute. Upload reports, verify extracted values, and watch your health history take shape."
      />

      <main className="flex flex-1 items-center justify-center bg-surface px-6 py-10">
        <div className="w-full max-w-[400px]">
          <div className="mb-8 lg:hidden">
            <BrandMark />
          </div>

          {/* Step indicator */}
          <div className="mb-6 flex items-center gap-2.5" aria-label="Signup progress">
            {steps.map((s, i) => {
              const done = i < stepIndex;
              const current = i === stepIndex;
              return (
                <div
                  key={s}
                  className={cn(
                    "flex items-center gap-2",
                    i < steps.length - 1 ? "flex-1" : "shrink-0"
                  )}
                >
                  <span
                    className={cn(
                      "flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs font-semibold transition-colors tabular-nums",
                      done || current
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-surface-2 text-subtle-foreground",
                      current && "ring-4 ring-primary-soft"
                    )}
                  >
                    {done ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : i + 1}
                  </span>
                  <span
                    className={cn(
                      "whitespace-nowrap text-[13px] font-medium",
                      current ? "text-foreground" : "text-subtle-foreground"
                    )}
                  >
                    {s === "account" ? "Account" : "Health profile"}
                  </span>
                  {i < steps.length - 1 && (
                    <div className="h-0.5 flex-1 overflow-hidden rounded-full bg-border">
                      <div
                        className={cn(
                          "h-full bg-primary transition-all duration-200",
                          done ? "w-full" : "w-0"
                        )}
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {error && (
            <Alert variant="destructive" className="mb-5">
              <AlertCircle className="h-4 w-4" aria-hidden="true" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {step === "account" ? (
            <form
              id="signup-account-form"
              onSubmit={handleAccountNext}
              noValidate
              className="space-y-4"
            >
              <div className="mb-2 space-y-1.5">
                <h1 className="text-2xl font-semibold leading-8 tracking-[-0.01em] text-foreground">
                  Create your account
                </h1>
                <p className="text-sm text-muted-foreground">
                  Start organizing your lab reports and health trends.
                </p>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="fullName">Full name</Label>
                <Input
                  id="fullName"
                  placeholder="Jane Smith"
                  value={fullName}
                  onChange={(e) => {
                    setFullName(e.target.value);
                    if (fieldErrors.fullName) setFieldErrors((p) => ({ ...p, fullName: undefined }));
                  }}
                  isError={Boolean(fieldErrors.fullName)}
                  aria-invalid={Boolean(fieldErrors.fullName)}
                  aria-describedby={fieldErrors.fullName ? "fullName-error" : undefined}
                  required
                  autoFocus
                  autoComplete="name"
                />
                {fieldErrors.fullName && (
                  <p id="fullName-error" className="text-xs text-danger m-0">
                    {fieldErrors.fullName}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="signupEmail">Email address</Label>
                <Input
                  id="signupEmail"
                  type="email"
                  placeholder="jane@example.com"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (fieldErrors.email) setFieldErrors((p) => ({ ...p, email: undefined }));
                  }}
                  isError={Boolean(fieldErrors.email)}
                  aria-invalid={Boolean(fieldErrors.email)}
                  aria-describedby={fieldErrors.email ? "signupEmail-error" : undefined}
                  required
                  autoComplete="email"
                />
                {fieldErrors.email && (
                  <p id="signupEmail-error" className="text-xs text-danger m-0">
                    {fieldErrors.email}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="signupPassword">Password</Label>
                <PasswordInput
                  id="signupPassword"
                  placeholder="8+ characters"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (fieldErrors.password) setFieldErrors((p) => ({ ...p, password: undefined }));
                  }}
                  isError={Boolean(fieldErrors.password)}
                  aria-invalid={Boolean(fieldErrors.password)}
                  aria-describedby={fieldErrors.password ? "signupPassword-error" : undefined}
                  required
                  minLength={8}
                  autoComplete="new-password"
                />

                <div className="space-y-1 pt-1">
                  <div className="flex gap-1" aria-hidden="true">
                    {[0, 1, 2, 3].map((n) => (
                      <div
                        key={n}
                        className={cn(
                          "h-1 flex-1 rounded-full transition-colors duration-200",
                          score > n
                            ? score <= 1
                              ? "bg-danger"
                              : score <= 2
                                ? "bg-warning"
                                : "bg-success"
                            : "bg-border"
                        )}
                      />
                    ))}
                  </div>
                  {score > 0 && (
                    <p className="text-xs text-subtle-foreground m-0">
                      Password strength: {STRENGTH_LABELS[score]}
                    </p>
                  )}
                </div>

                {fieldErrors.password && (
                  <p id="signupPassword-error" className="text-xs text-danger m-0">
                    {fieldErrors.password}
                  </p>
                )}
              </div>

              <Button
                id="signup-next"
                type="submit"
                variant="primary"
                size="lg"
                className="w-full"
              >
                <span>Continue</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </form>
          ) : (
            <form
              id="signup-profile-form"
              onSubmit={handleSubmit}
              className="space-y-4"
            >
              <div className="mb-2 space-y-1.5">
                <h1 className="text-2xl font-semibold leading-8 tracking-[-0.01em] text-foreground">
                  Health profile
                </h1>
                <p className="text-sm text-muted-foreground">
                  Optional details to personalize your experience. All fields are user-entered.
                </p>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="dob">Date of birth</Label>
                <Input
                  id="dob"
                  type="date"
                  value={dob}
                  onChange={(e) => setDob(e.target.value)}
                  autoFocus
                  autoComplete="bday"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="sex">Biological sex</Label>
                <Select
                  id="sex"
                  value={sex}
                  onChange={(e) => setSex(e.target.value)}
                  autoComplete="sex"
                >
                  <option value="">Prefer not to say</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="condition">
                  Conditions you manage{" "}
                  <span className="font-normal text-subtle-foreground">
                    (user-entered, not diagnosed)
                  </span>
                </Label>
                <div className="flex gap-2">
                  <Input
                    id="condition"
                    placeholder="e.g. Diabetes, Hypertension"
                    value={condition}
                    onChange={(e) => setCondition(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addCondition();
                      }
                    }}
                  />
                  <Button
                    type="button"
                    variant="secondary"
                    size="icon"
                    className="h-9 w-10 shrink-0"
                    onClick={addCondition}
                    aria-label="Add condition"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </div>

                {conditions.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1.5">
                    {conditions.map((c) => (
                      <Badge key={c} variant="info" className="gap-1 pr-1.5">
                        <span>{c}</span>
                        <button
                          type="button"
                          aria-label={`Remove ${c}`}
                          onClick={() => setConditions(conditions.filter((x) => x !== c))}
                          className="inline-flex h-4 w-4 items-center justify-center rounded border-0 bg-transparent p-0 text-current hover:bg-info/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
                        >
                          <X className="h-3 w-3" aria-hidden="true" />
                        </button>
                      </Badge>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex gap-3 pt-1">
                <Button
                  type="button"
                  variant="secondary"
                  size="lg"
                  className="flex-1"
                  onClick={() => setStep("account")}
                >
                  Back
                </Button>
                <Button
                  id="signup-submit"
                  type="submit"
                  variant="primary"
                  size="lg"
                  disabled={loading}
                  className="flex-[2]"
                >
                  {loading ? (
                    <>
                      <Spinner size="sm" className="text-primary-foreground" />
                      <span>Creating account...</span>
                    </>
                  ) : (
                    <span>Create account</span>
                  )}
                </Button>
              </div>
            </form>
          )}

          <p className="mt-6 text-center text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link
              href="/auth/login"
              className="font-medium text-primary hover:underline no-underline"
            >
              Sign in
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
