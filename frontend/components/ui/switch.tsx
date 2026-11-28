import * as React from "react";
import { cn } from "@/lib/utils";

export interface SwitchProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type"> {
  label?: React.ReactNode;
}

const Switch = React.forwardRef<HTMLInputElement, SwitchProps>(
  ({ className, id, label, checked, disabled, ...props }, ref) => {
    const generatedId = React.useId();
    const inputId = id || generatedId;

    return (
      <div className="inline-flex items-center gap-3">
        <div className="relative inline-flex items-center">
          <input
            type="checkbox"
            role="switch"
            id={inputId}
            ref={ref}
            checked={checked}
            disabled={disabled}
            className="peer sr-only"
            {...props}
          />
          <div
            className={cn(
              "h-5 w-9 cursor-pointer rounded-full border border-transparent bg-[var(--color-neutral-300)] transition-colors duration-200 ease-in-out peer-checked:bg-[var(--primary)] peer-focus-visible:ring-2 peer-focus-visible:ring-[var(--primary)] peer-focus-visible:ring-offset-2 peer-disabled:cursor-not-allowed peer-disabled:opacity-50",
              className
            )}
          />
          <div className="pointer-events-none absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-white shadow-xs transition-transform duration-200 ease-in-out peer-checked:translate-x-4" />
        </div>
        {label && (
          <label
            htmlFor={inputId}
            className="cursor-pointer select-none text-sm font-medium text-[var(--text)]"
          >
            {label}
          </label>
        )}
      </div>
    );
  }
);
Switch.displayName = "Switch";

export { Switch };
