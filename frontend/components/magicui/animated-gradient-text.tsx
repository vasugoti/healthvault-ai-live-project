import React, { ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface AnimatedGradientTextProps {
  children: ReactNode;
  className?: string;
  speed?: number; // seconds
  colorFrom?: string;
  colorTo?: string;
}

/**
 * AnimatedGradientText Component (Magic UI)
 * Upstream: https://magicui.design/docs/components/animated-gradient-text
 * Clean gradient text banner/badge suited for healthcare highlights and announcements.
 */
export function AnimatedGradientText({
  children,
  className,
  speed = 6,
  colorFrom = "var(--primary)",
  colorTo = "var(--ring)",
}: AnimatedGradientTextProps) {
  return (
    <div
      className={cn(
        "group relative mx-auto flex max-w-fit flex-row items-center justify-center rounded-full px-3.5 py-1 text-xs font-medium backdrop-blur-sm transition-all duration-300",
        "border border-primary/15 bg-surface/90 shadow-[0_1px_4px_rgba(33,104,213,0.06)] hover:shadow-[0_2px_8px_rgba(33,104,213,0.12)]",
        className
      )}
    >
      <span
        className="inline-block bg-gradient-to-r from-[var(--color-from)] via-[var(--color-to)] to-[var(--color-from)] bg-[length:200%_auto] bg-clip-text text-transparent animate-gradient-shift motion-reduce:!animate-none"
        style={
          {
            "--color-from": colorFrom,
            "--color-to": colorTo,
            "--speed": `${speed}s`,
          } as React.CSSProperties
        }
      >
        {children}
      </span>
      <style>{`
        @keyframes gradient-shift {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        .animate-gradient-shift {
          animation: gradient-shift var(--speed, 6s) ease infinite;
        }
      `}</style>
    </div>
  );
}
