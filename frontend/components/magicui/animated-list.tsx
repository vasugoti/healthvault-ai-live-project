"use client";

import React, { useEffect, useMemo, useState } from "react";
import { cn } from "@/lib/utils";

export interface AnimatedListProps {
  children: React.ReactNode;
  className?: string;
  delay?: number; // interval between items in ms
}

/**
 * AnimatedList Component (Magic UI)
 * Upstream: https://magicui.design/docs/components/animated-list
 * Sequentially renders list items with smooth entrance transitions.
 * Ideal for medication reminders, live notifications, and audit feeds.
 */
export function AnimatedList({
  children,
  className,
  delay = 1000,
}: AnimatedListProps) {
  const [index, setIndex] = useState(0);
  const childrenArray = useMemo(() => React.Children.toArray(children), [children]);

  useEffect(() => {
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    if (index < childrenArray.length - 1) {
      const timer = setTimeout(() => {
        setIndex((prev) => prev + 1);
      }, delay);
      return () => clearTimeout(timer);
    }
  }, [index, delay, childrenArray.length]);

  const isReducedMotion = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const itemsToShow = useMemo(
    () => (isReducedMotion ? childrenArray : childrenArray.slice(0, index + 1).reverse()),
    [isReducedMotion, index, childrenArray]
  );

  return (
    <div className={cn("flex flex-col items-center gap-3", className)}>
      {itemsToShow.map((item, idx) => (
        <div
          key={(item as React.ReactElement).key || idx}
          className="w-full transition-all duration-300 ease-out animate-item-enter motion-reduce:!animate-none"
        >
          {item}
        </div>
      ))}
      <style>{`
        @keyframes item-enter {
          0% {
            opacity: 0;
            transform: scale(0.96) translateY(-8px);
          }
          100% {
            opacity: 1;
            transform: scale(1) translateY(0);
          }
        }
        .animate-item-enter {
          animation: item-enter 300ms ease-out forwards;
        }
      `}</style>
    </div>
  );
}
