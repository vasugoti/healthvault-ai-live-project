import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const pageHeaderVariants = cva(
  "flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between",
  {
    variants: {
      spacing: {
        default: "mb-6",
        compact: "mb-4",
      },
    },
    defaultVariants: {
      spacing: "default",
    },
  }
);

export interface PageHeaderProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "title">,
    VariantProps<typeof pageHeaderVariants> {
  title: React.ReactNode;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  eyebrow?: React.ReactNode;
}

function PageHeader({
  title,
  description,
  actions,
  eyebrow,
  spacing,
  className,
  ...props
}: PageHeaderProps) {
  return (
    <div className={cn(pageHeaderVariants({ spacing }), className)} {...props}>
      <div className="min-w-0 space-y-1">
        {eyebrow && (
          <div className="text-xs font-medium text-primary">{eyebrow}</div>
        )}
        <h1 className="text-2xl font-semibold leading-8 tracking-[-0.01em] text-foreground">
          {title}
        </h1>
        {description && (
          <p className="text-sm leading-5 text-muted-foreground">{description}</p>
        )}
      </div>
      {actions && (
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {actions}
        </div>
      )}
    </div>
  );
}

export { PageHeader, pageHeaderVariants };
