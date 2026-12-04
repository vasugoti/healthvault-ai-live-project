import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const statCardVariants = cva(
  "flex flex-col justify-between gap-3 rounded-[var(--radius-lg)] border border-border bg-surface p-5 text-foreground shadow-sm transition-colors duration-150",
  {
    variants: {
      variant: {
        default: "",
        interactive: "hover:border-border-strong hover:bg-surface-2/40 cursor-pointer",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

const deltaToneClasses = {
  neutral: "text-muted-foreground bg-surface-2 border-border",
  success: "text-success bg-success-soft border-success/25",
  warning: "text-warning bg-warning-soft border-warning/30",
  danger: "text-danger bg-danger-soft border-danger/25",
} as const;

export interface StatCardProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof statCardVariants> {
  label: React.ReactNode;
  value: React.ReactNode;
  delta?: React.ReactNode;
  deltaTone?: keyof typeof deltaToneClasses;
  icon?: React.ReactNode;
  sparkline?: React.ReactNode;
  footnote?: React.ReactNode;
}

function StatCard({
  label,
  value,
  delta,
  deltaTone = "neutral",
  icon,
  sparkline,
  footnote,
  variant,
  className,
  ...props
}: StatCardProps) {
  return (
    <div className={cn(statCardVariants({ variant }), className)} {...props}>
      <div className="flex items-start justify-between gap-3">
        <span className="text-[13px] font-medium leading-5 text-muted-foreground">
          {label}
        </span>
        {icon && (
          <span
            aria-hidden="true"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[var(--radius-md)] bg-primary-soft text-primary"
          >
            {icon}
          </span>
        )}
      </div>

      <div className="flex items-end justify-between gap-3">
        <div className="min-w-0 space-y-1">
          <div className="font-mono text-2xl font-semibold leading-8 tracking-tight text-foreground tabular-nums">
            {value}
          </div>
          {delta && (
            <span
              className={cn(
                "inline-flex items-center rounded-[var(--radius-sm)] border px-2 py-0.5 text-xs font-medium tabular-nums",
                deltaToneClasses[deltaTone]
              )}
            >
              {delta}
            </span>
          )}
        </div>
        {sparkline && <div className="shrink-0">{sparkline}</div>}
      </div>

      {footnote && (
        <div className="text-xs leading-4 text-subtle-foreground">{footnote}</div>
      )}
    </div>
  );
}

export { StatCard, statCardVariants };
