import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
import { Loader2 } from "lucide-react";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl border-0 font-sans text-sm font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 select-none cursor-pointer active:scale-[0.98]",
  {
    variants: {
      variant: {
        primary:
          "bg-primary text-primary-foreground shadow-sm hover:bg-primary-hover",
        default:
          "bg-primary text-primary-foreground shadow-sm hover:bg-primary-hover",
        secondary:
          "bg-surface text-foreground border border-solid border-border shadow-sm hover:bg-surface-2 hover:border-border-strong",
        outline:
          "border border-solid border-border bg-transparent text-foreground hover:bg-primary-soft hover:text-primary hover:border-primary/30",
        ghost:
          "bg-transparent text-muted-foreground hover:bg-surface-2 hover:text-foreground",
        soft:
          "bg-primary-soft text-primary hover:bg-primary/15",
        destructive:
          "bg-danger-soft text-danger border border-danger/25 hover:bg-danger/15",
        link:
          "text-primary underline-offset-4 hover:underline p-0 h-auto font-semibold",
      },
      size: {
        sm: "h-8 rounded-[var(--radius-sm)] px-3 text-xs",
        md: "h-9 px-4 py-2 text-sm",
        default: "h-9 px-4 py-2 text-sm",
        lg: "h-11 rounded-[var(--radius-md)] px-6 text-sm font-semibold",
        icon: "h-9 w-9 p-0 rounded-[var(--radius-md)]",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  isLoading?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, isLoading = false, children, disabled, ...props }, ref) => {
    return (
      <button
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        disabled={disabled || isLoading}
        {...props}
      >
        {isLoading && <Loader2 className="h-4 w-4 animate-spin text-current" aria-hidden="true" />}
        {children}
      </button>
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
