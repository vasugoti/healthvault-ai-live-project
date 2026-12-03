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
          "block text-[13px] font-medium leading-5 text-foreground select-none",
          className
        )}
        {...props}
      >
        {children}
        {isRequired && <span className="ms-1 text-danger" aria-hidden="true">*</span>}
      </label>
    );
  }
);
Label.displayName = "Label";

export { Label };
