import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
import type { ZoneResult } from "@/lib/healthRanges";

const rangeBarVariants = cva("w-full space-y-1.5", {
  variants: {
    size: {
      sm: "text-[11px]",
      md: "text-xs",
    },
  },
  defaultVariants: {
    size: "md",
  },
});

const markerToneClasses = {
  safe: "bg-success",
  moderate: "bg-warning",
  danger: "bg-danger",
} as const;

export interface RangeBarProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof rangeBarVariants> {
  value: number;
  zoneInfo: Pick<ZoneResult, "zone" | "label" | "rangeText" | "refLow" | "refHigh">;
  unit?: string;
  showLabels?: boolean;
}

function computeMarkerPercent(
  value: number,
  zoneInfo: RangeBarProps["zoneInfo"]
): number {
  const { refLow, refHigh, zone } = zoneInfo;

  if (
    refLow !== undefined &&
    refHigh !== undefined &&
    Number.isFinite(refLow) &&
    Number.isFinite(refHigh) &&
    refHigh > refLow
  ) {
    const span = refHigh - refLow;
    if (value < refLow) {
      const ratio = Math.max(0, 1 - (refLow - value) / (span * 0.6));
      return Math.max(4, Math.min(23, ratio * 25));
    }
    if (value <= refHigh) {
      const ratio = (value - refLow) / span;
      return 25 + ratio * 50;
    }
    const ratio = Math.min(1, (value - refHigh) / (span * 0.6));
    return Math.max(77, Math.min(96, 75 + ratio * 25));
  }

  if (zone === "safe") return 50;
  if (zone === "moderate") return 78;
  return 92;
}

function RangeBar({
  value,
  zoneInfo,
  unit,
  showLabels = true,
  size,
  className,
  ...props
}: RangeBarProps) {
  const percent = computeMarkerPercent(value, zoneInfo);
  const trackHeight = size === "sm" ? "h-1.5" : "h-2";
  const markerSize = size === "sm" ? "h-3 w-3" : "h-3.5 w-3.5";

  return (
    <div
      role="img"
      aria-label={`${value}${unit ? ` ${unit}` : ""}: ${zoneInfo.label}. Reference range: ${zoneInfo.rangeText}`}
      className={cn(rangeBarVariants({ size }), className)}
      {...props}
    >
      <div className="relative flex items-center py-1">
        <div
          className={cn(
            "flex w-full overflow-hidden rounded-full bg-surface-2",
            trackHeight
          )}
        >
          <div className="w-1/4 bg-warning/25" />
          <div className="w-1/2 bg-success/30 border-x border-surface" />
          <div className="w-1/4 bg-danger/25" />
        </div>
        <span
          className={cn(
            "absolute top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-surface shadow-sm",
            markerSize,
            markerToneClasses[zoneInfo.zone]
          )}
          style={{ left: `${percent}%` }}
        />
      </div>

      {showLabels && (
        <div className="flex items-center justify-between gap-2 text-subtle-foreground tabular-nums">
          <span>Low</span>
          <span className="truncate font-mono text-muted-foreground">
            {zoneInfo.rangeText}
          </span>
          <span>High</span>
        </div>
      )}
    </div>
  );
}

export { RangeBar, rangeBarVariants };
