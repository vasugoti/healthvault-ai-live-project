"use client";

import type { HealthZone } from "@/lib/healthRanges";
import { zoneTokenStyles } from "./types";

export interface MetricSparklineProps {
  values: number[];
  zone: HealthZone;
  width?: number;
  height?: number;
}

export function MetricSparkline({
  values,
  zone,
  width = 88,
  height = 28,
}: MetricSparklineProps) {
  const { strokeVar } = zoneTokenStyles(zone);

  if (values.length < 2) {
    return (
      <div
        className="flex items-center justify-end text-[11px] font-mono text-subtle-foreground"
        style={{ width, height }}
        aria-label="Single recorded value"
      >
        <span className="inline-block h-1.5 w-8 rounded-full bg-border" />
      </div>
    );
  }

  const padding = 3;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const usableW = width - padding * 2;
  const usableH = height - padding * 2;

  const coords = values.map((val, idx) => {
    const x = padding + (idx / (values.length - 1)) * usableW;
    const y = padding + usableH - ((val - min) / span) * usableH;
    return { x, y };
  });

  const pointsAttr = coords
    .map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`)
    .join(" ");

  const last = coords[coords.length - 1];

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className="overflow-visible shrink-0"
      role="img"
      aria-label={`Trend across last ${values.length} readings`}
    >
      <polyline
        fill="none"
        stroke={strokeVar}
        strokeWidth={1.75}
        strokeLinecap="round"
        strokeLinejoin="round"
        points={pointsAttr}
      />
      <circle
        cx={last.x}
        cy={last.y}
        r={2.5}
        fill={strokeVar}
        stroke="var(--surface)"
        strokeWidth={1.5}
      />
    </svg>
  );
}
