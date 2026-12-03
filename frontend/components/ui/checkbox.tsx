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
              "peer h-4 w-4 appearance-none rounded-[4px] border border-border-strong bg-surface shadow-sm transition-all duration-150 checked:border-primary checked:bg-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer",
              className
            )}
            {...props}
          />
          <Check
            size={12}
            strokeWidth={3}
            className="pointer-events-none absolute text-primary-foreground opacity-0 transition-opacity peer-checked:opacity-100"
            aria-hidden="true"
          />
        </div>
        {(label || description) && (
          <label htmlFor={inputId} className="cursor-pointer select-none text-sm">
            {label && <div className="font-medium text-foreground">{label}</div>}
            {description && (
              <div className="text-xs text-muted-foreground">{description}</div>
            )}
          </label>
        )}
      </div>
    );
  }
);
Checkbox.displayName = "Checkbox";

export { Checkbox };
