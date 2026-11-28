"use client";

import React, { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export interface BlurFadeProps {
  children: React.ReactNode;
  className?: string;
  duration?: number; // seconds
  delay?: number; // seconds
  yOffset?: number; // px
  blur?: string;
  inView?: boolean;
}

/**
 * BlurFade Component (Magic UI)
 * Upstream: https://magicui.design/docs/components/blur-fade
 * Smooth blur-in reveal for timeline entries, medical records, and dashboard cards.
 */
export function BlurFade({
  children,
  className,
  duration = 0.45,
  delay = 0,
  yOffset = 8,
  blur = "6px",
  inView = true,
}: BlurFadeProps) {
  const [isVisible, setIsVisible] = useState(!inView);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    if (!inView) {
      const timer = setTimeout(() => setIsVisible(true), delay * 1000);
      return () => clearTimeout(timer);
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setTimeout(() => setIsVisible(true), delay * 1000);
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );

    if (ref.current) {
      observer.observe(ref.current);
    }

    return () => observer.disconnect();
  }, [inView, delay]);

  return (
    <div
      ref={ref}
      style={{
        transitionDuration: `${duration}s`,
        filter: isVisible ? "blur(0px)" : `blur(${blur})`,
        opacity: isVisible ? 1 : 0,
        transform: isVisible ? "translateY(0)" : `translateY(${yOffset}px)`,
      }}
      className={cn(
        "transition-all ease-out motion-reduce:!filter-none motion-reduce:!opacity-100 motion-reduce:!transform-none",
        className
      )}
    >
      {children}
    </div>
  );
}
