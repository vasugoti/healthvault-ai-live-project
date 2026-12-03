import React from "react";
import { cn } from "@/lib/utils";

export interface BorderBeamProps {
  className?: string;
  size?: number;
  duration?: number;
  borderWidth?: number;
  anchor?: number;
  colorFrom?: string;
  colorTo?: string;
  delay?: number;
  reverse?: boolean;
}

/**
 * BorderBeam Component (Magic UI)
 * Upstream: https://magicui.design/docs/components/border-beam
 * An animated beam of light traveling along container borders.
 * Perfect for priority vitals cards and critical health alerts.
 */
export function BorderBeam({
  className,
  size = 180,
  duration = 12,
  borderWidth = 1.5,
  anchor = 90,
  colorFrom = "var(--primary)",
  colorTo = "var(--ring)",
  delay = 0,
  reverse = false,
}: BorderBeamProps) {
  return (
    <div
      style={
        {
          "--size": `${size}px`,
          "--duration": `${duration}s`,
          "--anchor": `${anchor}%`,
          "--border-width": `${borderWidth}px`,
          "--color-from": colorFrom,
          "--color-to": colorTo,
          "--delay": `-${delay}s`,
          "--direction": reverse ? "reverse" : "normal",
        } as React.CSSProperties
      }
      className={cn(
        "pointer-events-none absolute inset-0 rounded-[inherit] [border:calc(var(--border-width)*1px)_solid_transparent]",
        "![mask-clip:padding-box,border-box] ![mask-composite:intersect] [mask:linear-gradient(transparent,transparent),linear-gradient(white,white)]",
        "after:absolute after:aspect-square after:w-[var(--size)] after:animate-border-beam after:[animation-delay:var(--delay)] after:[animation-direction:var(--direction)] after:[animation-duration:var(--duration)] after:[animation-iteration-count:infinite] after:[animation-timing-function:linear]",
        "after:[background:linear-gradient(to_left,var(--color-from),var(--color-to),transparent)] after:[offset-anchor:calc(var(--anchor)*1%)_50%] after:[offset-path:rect(0_auto_auto_0_round_calc(var(--size)*1px))]",
        "motion-reduce:after:hidden",
        className
      )}
    >
      <style>{`
        @keyframes border-beam {
          100% {
            offset-distance: 100%;
          }
        }
        .animate-border-beam {
          animation: border-beam var(--duration, 12s) linear infinite var(--direction, normal);
        }
      `}</style>
    </div>
  );
}
