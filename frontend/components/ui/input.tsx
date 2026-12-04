import * as React from "react";
import { cn } from "@/lib/utils";
import { Eye, EyeOff, Search, X } from "lucide-react";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  startIcon?: React.ReactNode;
  endIcon?: React.ReactNode;
  isError?: boolean;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, startIcon, endIcon, isError, ...props }, ref) => {
    return (
      <div className="relative w-full">
        {startIcon && (
          <div className="pointer-events-none absolute inset-y-0 start-0 flex items-center ps-3 text-subtle-foreground">
            {startIcon}
          </div>
        )}
        <input
          type={type}
          className={cn(
            "flex h-9 w-full rounded-[var(--radius-md)] border border-border-strong bg-surface px-3 py-1 text-sm text-foreground shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-subtle-foreground focus-visible:outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-ring/25 disabled:cursor-not-allowed disabled:bg-surface-2 disabled:opacity-60",
            startIcon && "ps-9",
            endIcon && "pe-9",
            isError && "border-danger focus-visible:border-danger focus-visible:ring-danger/25",
            className
          )}
          ref={ref}
          {...props}
        />
        {endIcon && (
          <div className="absolute inset-y-0 end-0 flex items-center pe-3 text-subtle-foreground">
            {endIcon}
          </div>
        )}
      </div>
    );
  }
);
Input.displayName = "Input";

export interface SearchInputProps extends Omit<InputProps, "type"> {
  onClear?: () => void;
}

const SearchInput = React.forwardRef<HTMLInputElement, SearchInputProps>(
  ({ value, onChange, onClear, className, ...props }, ref) => {
    return (
      <Input
        ref={ref}
        type="search"
        value={value}
        onChange={onChange}
        startIcon={<Search size={15} aria-hidden="true" />}
        endIcon={
          value && onClear ? (
            <button
              type="button"
              onClick={onClear}
              className="rounded p-0.5 text-subtle-foreground transition-colors hover:bg-surface-2 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer border-0 bg-transparent"
              aria-label="Clear search"
            >
              <X size={14} aria-hidden="true" />
            </button>
          ) : undefined
        }
        className={cn("pe-8", className)}
        {...props}
      />
    );
  }
);
SearchInput.displayName = "SearchInput";

const PasswordInput = React.forwardRef<HTMLInputElement, Omit<InputProps, "type">>(
  ({ className, ...props }, ref) => {
    const [show, setShow] = React.useState(false);
    return (
      <Input
        ref={ref}
        type={show ? "text" : "password"}
        endIcon={
          <button
            type="button"
            onClick={() => setShow((s) => !s)}
            className="inline-flex size-6 items-center justify-center rounded p-0 text-subtle-foreground transition-colors hover:bg-surface-2 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer border-0 bg-transparent"
            aria-label={show ? "Hide password" : "Show password"}
          >
            {show ? <EyeOff size={15} aria-hidden="true" /> : <Eye size={15} aria-hidden="true" />}
          </button>
        }
        className={cn("pe-9", className)}
        {...props}
      />
    );
  }
);
PasswordInput.displayName = "PasswordInput";

export { Input, SearchInput, PasswordInput };
