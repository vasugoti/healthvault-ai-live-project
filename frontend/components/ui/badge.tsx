import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold tracking-wide transition-colors focus:outline-none",
  {
    variants: {
      variant: {
        default:
          "bg-[var(--secondary)] text-[var(--primary)] border border-[var(--color-brand-100)]",
        primary:
          "bg-[var(--primary)] text-white shadow-xs",
        success:
          "bg-[var(--color-verified-bg)] text-[var(--color-verified-text)] border border-[var(--color-verified-border)]",
        warning:
          "bg-[var(--color-unverified-bg)] text-[var(--color-unverified-text)] border border-[var(--color-unverified-border)]",
        destructive:
          "bg-[var(--color-error-bg)] text-[var(--color-error-text)] border border-[var(--color-error-border)]",
        outline:
          "border border-[var(--border)] text-[var(--text-2)] bg-[var(--surface)]",
        neutral:
          "bg-[var(--color-neutral-100)] text-[var(--color-neutral-700)] border border-[var(--color-neutral-200)]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {
  withDot?: boolean;
}

function Badge({ className, variant, withDot, children, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props}>
      {withDot && (
        <span
          className={cn(
            "h-1.5 w-1.5 rounded-full",
            variant === "success" && "bg-[var(--success)]",
            variant === "warning" && "bg-[var(--warning)]",
            variant === "destructive" && "bg-[var(--danger)]",
            variant === "primary" && "bg-white",
            (!variant || variant === "default") && "bg-[var(--primary)]"
          )}
        />
      )}
      {children}
    </div>
  );
}

export { Badge, badgeVariants };
