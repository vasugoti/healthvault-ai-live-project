"use client";

import React, { useCallback, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export interface MagicCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  className?: string;
  gradientSize?: number;
  gradientColor?: string;
  gradientOpacity?: number;
}

/**
 * MagicCard Component (Magic UI)
 * Upstream: https://magicui.design/docs/components/magic-card
 * Spotlight card with dynamic mouse-tracking glow for healthcare dashboard cards and metric widgets.
 */
export function MagicCard({
  children,
  className,
  gradientSize = 250,
  gradientColor = "rgba(33, 104, 213, 0.12)",
  gradientOpacity = 1,
  ...props
}: MagicCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState<{ x: number; y: number } | null>(null);
  const [opacity, setOpacity] = useState(0);

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    setPosition({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
    setOpacity(gradientOpacity);
  }, [gradientOpacity]);

  const handleMouseLeave = useCallback(() => {
    setOpacity(0);
  }, []);

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={cn(
        "relative overflow-hidden rounded-2xl border border-[#E5EBF3] bg-white p-6 shadow-sm transition-shadow duration-200 hover:shadow-md",
        className
      )}
      {...props}
    >
      {/* Spotlight radial gradient */}
      <div
        className="pointer-events-none absolute inset-0 -z-0 transition-opacity duration-300 motion-reduce:hidden"
        style={{
          opacity,
          background: position
            ? `radial-gradient(${gradientSize}px circle at ${position.x}px ${position.y}px, ${gradientColor}, transparent 80%)`
            : "none",
        }}
      />
      <div className="relative z-10">{children}</div>
    </div>
  );
}
