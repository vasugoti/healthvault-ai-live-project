"use client";

import React, { type ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/utils";

export interface ShimmerButtonProps extends ComponentPropsWithoutRef<"button"> {
  shimmerColor?: string;
  shimmerSize?: string;
  borderRadius?: string;
  shimmerDuration?: string;
  background?: string;
  className?: string;
  children?: React.ReactNode;
}

/**
 * ShimmerButton Component (Magic UI)
 * Upstream: https://magicui.design/docs/components/shimmer-button
 * Premium CTA button featuring a subtle traveling shimmer effect.
 */
export const ShimmerButton = React.forwardRef<HTMLButtonElement, ShimmerButtonProps>(
  (
    {
      shimmerColor = "var(--primary-foreground)",
      shimmerSize = "0.05em",
      shimmerDuration = "3s",
      borderRadius = "12px",
      background = "var(--primary)",
      className,
      children,
      disabled,
      ...props
    },
    ref
  ) => {
    return (
      <button
        ref={ref}
        disabled={disabled}
        style={
          {
            "--shimmer-color": shimmerColor,
            "--shimmer-size": shimmerSize,
            "--shimmer-duration": shimmerDuration,
            "--border-radius": borderRadius,
            "--bg": background,
          } as React.CSSProperties
        }
        className={cn(
          "group relative z-0 flex cursor-pointer items-center justify-center overflow-hidden whitespace-nowrap px-5 py-2.5 font-medium text-primary-foreground shadow-sm transition-all duration-300 hover:shadow-md active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50",
          "rounded-[var(--border-radius)] bg-[var(--bg)]",
          className
        )}
        {...props}
      >
        {/* Shimmer sweep effect */}
        <div className="absolute inset-0 -z-10 overflow-hidden rounded-[inherit] motion-reduce:hidden">
          <div
            className="absolute inset-[-100%] animate-shimmer-sweep"
            style={{
              background: `conic-gradient(from 0deg at 50% 50%, transparent 0deg, var(--shimmer-color) 60deg, transparent 120deg)`,
              animationDuration: "var(--shimmer-duration)",
            }}
          />
        </div>

        {/* Inner backdrop */}
        <div className="absolute inset-[1.5px] -z-10 rounded-[calc(var(--border-radius)-1.5px)] bg-[var(--bg)] transition-colors group-hover:bg-primary-hover" />

        {/* Content */}
        <span className="relative z-10 flex items-center gap-2 text-sm font-semibold tracking-wide text-primary-foreground">
          {children}
        </span>

        <style>{`
          @keyframes shimmer-sweep {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
          .animate-shimmer-sweep {
            animation: shimmer-sweep var(--shimmer-duration, 3s) linear infinite;
          }
        `}</style>
      </button>
    );
  }
);

ShimmerButton.displayName = "ShimmerButton";
