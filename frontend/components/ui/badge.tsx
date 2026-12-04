import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] px-2.5 py-0.5 text-xs font-medium tracking-normal transition-colors focus:outline-none",
  {
    variants: {
      variant: {
        default:
          "bg-primary-soft text-primary border border-primary/20",
        primary:
          "bg-primary text-primary-foreground shadow-sm",
        neutral:
          "bg-surface-2 text-foreground border border-border",
        success:
          "bg-success-soft text-success border border-success/25",
        warning:
          "bg-warning-soft text-warning border border-warning/30",
        danger:
          "bg-danger-soft text-danger border border-danger/25",
        destructive:
          "bg-danger-soft text-danger border border-danger/25",
        info:
          "bg-info-soft text-info border border-info/25",
        outline:
          "border border-border text-muted-foreground bg-surface",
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
  icon?: React.ReactNode;
}

function Badge({ className, variant, withDot, icon, children, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props}>
      {withDot && (
        <span
          aria-hidden="true"
          className={cn(
            "h-1.5 w-1.5 shrink-0 rounded-full",
            variant === "success" && "bg-success",
            variant === "warning" && "bg-warning",
            (variant === "danger" || variant === "destructive") && "bg-danger",
            variant === "info" && "bg-info",
            variant === "neutral" && "bg-muted-foreground",
            variant === "outline" && "bg-muted-foreground",
            variant === "primary" && "bg-primary-foreground",
            (!variant || variant === "default") && "bg-primary"
          )}
        />
      )}
      {icon && (
        <span className="inline-flex shrink-0 items-center" aria-hidden="true">
          {icon}
        </span>
      )}
      {children}
    </div>
  );
}

export { Badge, badgeVariants };
