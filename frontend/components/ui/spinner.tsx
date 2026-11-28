import * as React from "react";
import { cn } from "@/lib/utils";
import { Loader2 } from "lucide-react";

export interface SpinnerProps extends React.HTMLAttributes<HTMLDivElement> {
  size?: "sm" | "default" | "lg";
}

export function Spinner({ size = "default", className, ...props }: SpinnerProps) {
  const sizeMap = {
    sm: 14,
    default: 18,
    lg: 26,
  };

  return (
    <div
      role="status"
      className={cn("inline-flex items-center justify-center text-[var(--primary)]", className)}
      {...props}
    >
      <Loader2
        size={sizeMap[size]}
        className="animate-spin text-current"
        aria-hidden="true"
      />
      <span className="sr-only">Loading...</span>
    </div>
  );
}
