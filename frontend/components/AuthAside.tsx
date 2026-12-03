import React from "react";
import Link from "next/link";
import { Lock, ShieldCheck, Sparkles, UserCheck } from "lucide-react";
import { cn } from "@/lib/utils";

export function BrandMark({
  inverted = false,
  className,
}: {
  inverted?: boolean;
  className?: string;
}) {
  return (
    <Link
      href="/"
      className={cn(
        "inline-flex items-center gap-2.5 no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-[var(--radius-md)]",
        className
      )}
    >
      <span
        className={cn(
          "flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-md)]",
          inverted
            ? "bg-white/15 text-white ring-1 ring-white/20"
            : "bg-primary text-primary-foreground"
        )}
      >
        <ShieldCheck className="h-5 w-5" aria-hidden="true" />
      </span>
      <span className="flex flex-col">
        <span
          className={cn(
            "text-base font-semibold tracking-tight leading-tight",
            inverted ? "text-white" : "text-foreground"
          )}
        >
          HealthVault{" "}
          <span className={inverted ? "text-white/80" : "text-primary"}>AI</span>
        </span>
        <span
          className={cn(
            "text-[11px] font-medium leading-tight",
            inverted ? "text-white/70" : "text-subtle-foreground"
          )}
        >
          Personal Health Intelligence
        </span>
      </span>
    </Link>
  );
}

const TRUST_POINTS = [
  {
    icon: Lock,
    title: "Encrypted storage",
    description: "Your uploaded lab PDFs and prescriptions stay private to your account.",
  },
  {
    icon: UserCheck,
    title: "You own your data",
    description: "Review, verify, export, or delete your health records at any time.",
  },
  {
    icon: Sparkles,
    title: "AI that explains, not diagnoses",
    description: "Plain-language summaries grounded strictly in your own test results.",
  },
];

export default function AuthAside({
  title = "Your health records, organized and understood.",
  subtitle = "Upload lab reports, track longitudinal trends, and ask questions grounded in your own medical history.",
}: {
  title?: React.ReactNode;
  subtitle?: string;
}) {
  return (
    <aside
      aria-label="HealthVault AI overview"
      className="hidden lg:flex lg:w-[45%] lg:shrink-0 lg:flex-col lg:justify-between bg-[linear-gradient(165deg,var(--primary)_0%,var(--auth-gradient-mid)_52%,var(--auth-gradient-end)_100%)] p-10 xl:p-12 text-white"
    >
      <BrandMark inverted />

      <div className="my-auto max-w-md space-y-8 py-8">
        <div className="space-y-3">
          <h1 className="text-3xl font-semibold leading-9 tracking-[-0.01em] text-white">
            {title}
          </h1>
          <p className="text-sm leading-6 text-white/75">{subtitle}</p>
        </div>

        <ul className="space-y-5 list-none p-0 m-0">
          {TRUST_POINTS.map(({ icon: Icon, title: pointTitle, description }) => (
            <li key={pointTitle} className="flex items-start gap-3.5">
              <span
                aria-hidden="true"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-md)] bg-white/10 ring-1 ring-white/15 text-white"
              >
                <Icon className="h-4 w-4" />
              </span>
              <div className="space-y-0.5">
                <div className="text-sm font-medium text-white">{pointTitle}</div>
                <p className="text-[13px] leading-5 text-white/70 m-0">
                  {description}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <p className="border-t border-white/15 pt-5 text-xs leading-5 text-white/65 m-0">
        HealthVault AI describes what your records show and is not medical advice.
      </p>
    </aside>
  );
}
