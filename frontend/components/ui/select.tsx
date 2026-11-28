import * as React from "react";
import { cn } from "@/lib/utils";
import { ChevronDown } from "lucide-react";

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  isError?: boolean;
}

const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, children, isError, ...props }, ref) => {
    return (
      <div className="relative w-full">
        <select
          ref={ref}
          className={cn(
            "flex h-9 w-full appearance-none rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 pe-8 py-1 text-sm text-[var(--text)] shadow-xs transition-colors focus-visible:outline-none focus-visible:border-[var(--primary)] focus-visible:ring-2 focus-visible:ring-[rgba(33,104,213,0.18)] disabled:cursor-not-allowed disabled:bg-[var(--color-neutral-50)] disabled:opacity-60 cursor-pointer",
            isError && "border-[var(--danger)] focus-visible:ring-[rgba(217,87,87,0.18)]",
            className
          )}
          {...props}
        >
          {children}
        </select>
        <ChevronDown
          size={14}
          className="pointer-events-none absolute inset-y-0 end-0 my-auto me-3 text-[var(--text-muted)]"
          aria-hidden="true"
        />
      </div>
    );
  }
);
Select.displayName = "Select";

export { Select };
