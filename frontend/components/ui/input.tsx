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
          <div className="pointer-events-none absolute inset-y-0 start-0 flex items-center ps-3 text-[var(--text-muted)]">
            {startIcon}
          </div>
        )}
        <input
          type={type}
          className={cn(
            "flex h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1 text-sm text-[var(--text)] shadow-xs transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-[var(--text-muted)] focus-visible:outline-none focus-visible:border-[var(--primary)] focus-visible:ring-2 focus-visible:ring-[rgba(33,104,213,0.18)] disabled:cursor-not-allowed disabled:bg-[var(--color-neutral-50)] disabled:opacity-60",
            startIcon && "ps-9",
            endIcon && "pe-9",
            isError && "border-[var(--danger)] focus-visible:ring-[rgba(217,87,87,0.18)]",
            className
          )}
          ref={ref}
          {...props}
        />
        {endIcon && (
          <div className="absolute inset-y-0 end-0 flex items-center pe-3 text-[var(--text-muted)]">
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
        startIcon={<Search size={15} />}
        endIcon={
          value && onClear ? (
            <button
              type="button"
              onClick={onClear}
              className="rounded p-0.5 hover:bg-[var(--color-neutral-100)] text-[var(--text-muted)] hover:text-[var(--text)] transition-colors"
              aria-label="Clear search"
            >
              <X size={14} />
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
            className="rounded p-0.5 hover:bg-[var(--color-neutral-100)] text-[var(--text-muted)] hover:text-[var(--text)] transition-colors cursor-pointer"
            aria-label={show ? "Hide password" : "Show password"}
          >
            {show ? <EyeOff size={15} /> : <Eye size={15} />}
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
