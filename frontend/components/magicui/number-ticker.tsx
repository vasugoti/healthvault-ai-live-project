"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export interface NumberTickerProps {
  value: number;
  startValue?: number;
  direction?: "up" | "down";
  delay?: number; // seconds
  decimalPlaces?: number;
  className?: string;
}

/**
 * NumberTicker Component (Magic UI)
 * Upstream: https://magicui.design/docs/components/number-ticker
 * Smoothly animates numbers for healthcare statistics, vitals, and metrics.
 * Respects prefers-reduced-motion.
 */
export function NumberTicker({
  value,
  startValue = 0,
  direction = "up",
  delay = 0,
  decimalPlaces = 0,
  className,
}: NumberTickerProps) {
  const [displayValue, setDisplayValue] = useState(startValue);
  const ref = useRef<HTMLSpanElement>(null);
  const hasAnimated = useRef(false);
  const currentValueRef = useRef(startValue);
  const timeoutIdRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const rafIdRef = useRef<number | null>(null);

  useEffect(() => {
    let isCancelled = false;

    const cancelActiveAnimation = () => {
      if (timeoutIdRef.current !== null) {
        clearTimeout(timeoutIdRef.current);
        timeoutIdRef.current = null;
      }
      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
    };

    // Cancel any active animation or delay before evaluating new props
    cancelActiveAnimation();

    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      currentValueRef.current = value;
      return;
    }

    const startAnimation = () => {
      cancelActiveAnimation();

      timeoutIdRef.current = setTimeout(() => {
        if (isCancelled) return;

        const start = performance.now();
        const duration = 1400; // ms
        const from = hasAnimated.current
          ? currentValueRef.current
          : direction === "down"
            ? Math.max(startValue, value * 1.5)
            : startValue;
        const to = value;

        const animate = (currentTime: number) => {
          if (isCancelled) return;

          const elapsed = currentTime - start;
          const progress = Math.min(elapsed / duration, 1);
          // Ease-out cubic
          const easeOut = 1 - Math.pow(1 - progress, 3);
          const current = from + (to - from) * easeOut;

          currentValueRef.current = current;
          setDisplayValue(current);

          if (progress < 1) {
            rafIdRef.current = requestAnimationFrame(animate);
          } else {
            currentValueRef.current = to;
            setDisplayValue(to);
            rafIdRef.current = null;
          }
        };

        rafIdRef.current = requestAnimationFrame(animate);
      }, delay * 1000);
    };

    if (hasAnimated.current) {
      // Component already entered viewport; animate directly from current value to new value
      startAnimation();
    } else {
      const observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting && !hasAnimated.current) {
            hasAnimated.current = true;
            startAnimation();
            observer.disconnect();
          }
        },
        { threshold: 0.1 }
      );

      if (ref.current) {
        observer.observe(ref.current);
      }

      return () => {
        isCancelled = true;
        cancelActiveAnimation();
        observer.disconnect();
      };
    }

    return () => {
      isCancelled = true;
      cancelActiveAnimation();
    };
  }, [value, startValue, direction, delay]);

  const isReducedMotion = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const valueToDisplay = isReducedMotion ? value : displayValue;

  const formatted = new Intl.NumberFormat("en-US", {
    minimumFractionDigits: decimalPlaces,
    maximumFractionDigits: decimalPlaces,
  }).format(valueToDisplay);

  return (
    <span
      ref={ref}
      className={cn("inline-block tabular-nums tracking-wider text-neutral-900 font-semibold", className)}
    >
      {formatted}
    </span>
  );
}
