import * as React from "react";
import { cn } from "@/lib/utils";

export interface LabelProps extends React.LabelHTMLAttributes<HTMLLabelElement> {
  isRequired?: boolean;
}

const Label = React.forwardRef<HTMLLabelElement, LabelProps>(
  ({ className, isRequired, children, ...props }, ref) => {
    return (
      <label
        ref={ref}
        className={cn(
          "block text-xs font-semibold uppercase tracking-wider text-[var(--color-neutral-700)] select-none",
          className
        )}
        {...props}
      >
        {children}
        {isRequired && <span className="ms-1 text-[var(--danger)]">*</span>}
      </label>
    );
  }
);
Label.displayName = "Label";

export { Label };
