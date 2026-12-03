import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const emptyStateVariants = cva(
  "flex flex-col items-center justify-center text-center rounded-[var(--radius-lg)] border border-dashed border-border bg-surface",
  {
    variants: {
      size: {
        sm: "px-4 py-6 gap-2.5",
        md: "px-6 py-10 gap-3",
        lg: "px-6 py-14 gap-4",
      },
    },
    defaultVariants: {
      size: "md",
    },
  }
);

export interface EmptyStateProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "title">,
    VariantProps<typeof emptyStateVariants> {
  icon?: React.ReactNode;
  title: React.ReactNode;
  description?: React.ReactNode;
  action?: React.ReactNode;
}

function EmptyState({
  icon,
  title,
  description,
  action,
  size,
  className,
  ...props
}: EmptyStateProps) {
  return (
    <div className={cn(emptyStateVariants({ size }), className)} {...props}>
      {icon && (
        <div
          aria-hidden="true"
          className="flex h-11 w-11 items-center justify-center rounded-[var(--radius-lg)] border border-border bg-surface-2 text-muted-foreground"
        >
          {icon}
        </div>
      )}
      <div className="space-y-1 max-w-sm">
        <p className="text-sm font-semibold text-foreground">{title}</p>
        {description && (
          <p className="text-[13px] leading-5 text-muted-foreground">{description}</p>
        )}
      </div>
      {action && <div className="mt-1">{action}</div>}
    </div>
  );
}

export { EmptyState, emptyStateVariants };
