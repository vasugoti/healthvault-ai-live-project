import * as React from "react";
import { cn } from "@/lib/utils";
import { Check } from "lucide-react";

export interface CheckboxProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type"> {
  label?: React.ReactNode;
  description?: React.ReactNode;
}

const Checkbox = React.forwardRef<HTMLInputElement, CheckboxProps>(
  ({ className, id, label, description, checked, disabled, ...props }, ref) => {
    const generatedId = React.useId();
    const inputId = id || generatedId;

    return (
      <div className="flex items-start gap-2.5">
        <div className="relative flex items-center justify-center pt-0.5">
          <input
            type="checkbox"
            id={inputId}
            ref={ref}
            checked={checked}
            disabled={disabled}
            className={cn(
              "peer h-4 w-4 appearance-none rounded border border-[var(--border)] bg-[var(--surface)] shadow-xs transition-all duration-150 checked:bg-[var(--primary)] checked:border-[var(--primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer",
              className
            )}
            {...props}
          />
          <Check
            size={12}
            strokeWidth={3}
            className="pointer-events-none absolute text-white opacity-0 transition-opacity peer-checked:opacity-100"
            aria-hidden="true"
          />
        </div>
        {(label || description) && (
          <label htmlFor={inputId} className="cursor-pointer select-none text-sm">
            {label && <div className="font-medium text-[var(--text)]">{label}</div>}
            {description && (
              <div className="text-xs text-[var(--text-2)]">{description}</div>
            )}
          </label>
        )}
      </div>
    );
  }
);
Checkbox.displayName = "Checkbox";

export { Checkbox };
