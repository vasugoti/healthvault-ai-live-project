"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceArea,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Info } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui";
import type { ZoneResult } from "@/lib/healthRanges";
import { zoneTokenStyles } from "./types";

export interface MetricChartPoint {
  id: string;
  date: string;
  fullDate: string;
  value: number;
}

export interface MetricTrendChartProps {
  data: MetricChartPoint[];
  unit: string;
  zoneInfo: ZoneResult;
}

export function MetricTrendChart({
  data,
  unit,
  zoneInfo,
}: MetricTrendChartProps) {
  if (data.length === 0) return null;

  const { strokeVar } = zoneTokenStyles(zoneInfo.zone);

  const numericBounds: number[] = data.map((d) => d.value);
  if (zoneInfo.refLow !== undefined && Number.isFinite(zoneInfo.refLow)) {
    numericBounds.push(zoneInfo.refLow);
  }
  if (zoneInfo.refHigh !== undefined && Number.isFinite(zoneInfo.refHigh)) {
    numericBounds.push(zoneInfo.refHigh);
  }

  const rawMin = Math.min(...numericBounds);
  const rawMax = Math.max(...numericBounds);
  const span = rawMax - rawMin || Math.max(Math.abs(rawMax) * 0.2, 5);
  const yMin = Math.floor((rawMin - span * 0.15) * 10) / 10;
  const yMax = Math.ceil((rawMax + span * 0.15) * 10) / 10;

  const hasRangeBand =
    zoneInfo.refLow !== undefined &&
    zoneInfo.refHigh !== undefined &&
    Number.isFinite(zoneInfo.refLow) &&
    Number.isFinite(zoneInfo.refHigh) &&
    zoneInfo.refHigh > zoneInfo.refLow;

  return (
    <Card>
      <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <CardTitle className="text-base">Trend over time</CardTitle>
          <CardDescription>
            Recorded values plotted against standard reference bounds
          </CardDescription>
        </div>
        <div className="inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border border-border bg-surface-2 px-2.5 py-1 text-xs text-muted-foreground">
          <Info className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
          <span>Target range: {zoneInfo.rangeText}</span>
        </div>
      </CardHeader>

      <CardContent>
        <div className="h-[290px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={data}
              margin={{ top: 12, right: 16, left: -8, bottom: 4 }}
            >
              <defs>
                <linearGradient id="metricDetailGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={strokeVar} stopOpacity={0.22} />
                  <stop offset="95%" stopColor={strokeVar} stopOpacity={0} />
                </linearGradient>
              </defs>

              <CartesianGrid
                strokeDasharray="3 3"
                stroke="var(--border)"
                vertical={false}
              />

              <XAxis
                dataKey="date"
                tick={{ fontSize: 11, fill: "var(--subtle-foreground)" }}
                axisLine={{ stroke: "var(--border)" }}
                tickLine={false}
              />

              <YAxis
                domain={[yMin, yMax]}
                tick={{ fontSize: 11, fill: "var(--subtle-foreground)" }}
                axisLine={false}
                tickLine={false}
                width={48}
              />

              {hasRangeBand && (
                <ReferenceArea
                  y1={zoneInfo.refLow}
                  y2={zoneInfo.refHigh}
                  fill="var(--success)"
                  fillOpacity={0.09}
                  strokeOpacity={0}
                />
              )}

              {zoneInfo.refLow !== undefined &&
                Number.isFinite(zoneInfo.refLow) && (
                  <ReferenceLine
                    y={zoneInfo.refLow}
                    stroke="var(--success)"
                    strokeDasharray="4 4"
                    strokeOpacity={0.65}
                  />
                )}

              {zoneInfo.refHigh !== undefined &&
                Number.isFinite(zoneInfo.refHigh) && (
                  <ReferenceLine
                    y={zoneInfo.refHigh}
                    stroke="var(--success)"
                    strokeDasharray="4 4"
                    strokeOpacity={0.65}
                  />
                )}

              <Tooltip
                content={({ active, payload }) => {
                  if (!active || !payload?.length) return null;
                  const point = payload[0].payload as MetricChartPoint;
                  return (
                    <div className="rounded-[var(--radius-md)] border border-border bg-surface px-3 py-2 text-xs shadow-md">
                      <div className="font-mono text-subtle-foreground">
                        {point.fullDate}
                      </div>
                      <div className="mt-0.5 font-mono text-sm font-semibold text-foreground tabular-nums">
                        {point.value}{" "}
                        <span className="text-xs font-normal text-muted-foreground">
                          {unit}
                        </span>
                      </div>
                    </div>
                  );
                }}
              />

              <Area
                type="monotone"
                dataKey="value"
                stroke={strokeVar}
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#metricDetailGrad)"
                dot={{
                  r: 4,
                  fill: strokeVar,
                  strokeWidth: 2,
                  stroke: "var(--surface)",
                }}
                activeDot={{
                  r: 6,
                  fill: strokeVar,
                  stroke: "var(--surface)",
                  strokeWidth: 2,
                }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {hasRangeBand && (
          <div className="mt-3 flex items-center gap-4 text-xs text-subtle-foreground">
            <span className="inline-flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className="inline-block h-2.5 w-4 rounded-xs border border-success/40 bg-success/15"
              />
              Reference safe band ({zoneInfo.rangeText})
            </span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
