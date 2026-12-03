"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Activity, ArrowRight, ShieldCheck } from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceArea,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { format } from "date-fns";
import { metricsApi } from "@/lib/api";
import { getMetricZoneInfo } from "@/lib/healthRanges";
import {
  Alert,
  AlertDescription,
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  EmptyState,
  Skeleton,
  Tabs,
  TabsList,
  TabsTrigger,
} from "@/components/ui";
import { AlertTriangle } from "lucide-react";

export interface DashboardMetricItem {
  id: string;
  metric_name: string;
  metric_category: string;
  value: number;
  unit: string;
  measured_at: string | null;
  verification_status: string;
  document_id: string;
}

interface SeriesPoint {
  date: string;
  fullDate: string;
  value: number;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ value?: number; payload?: SeriesPoint }>;
  unit: string;
  metricName: string;
}

function ChartTooltip({ active, payload, unit, metricName }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const point = payload[0];
  const val = point?.value;
  const fullDate = point?.payload?.fullDate;

  return (
    <div className="rounded-[var(--radius-md)] border border-border bg-surface px-3 py-2 text-xs text-foreground shadow-md">
      <div className="font-medium text-muted-foreground">{metricName}</div>
      <div className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-foreground">
        {val ?? ""} {unit}
      </div>
      {fullDate && (
        <div className="mt-0.5 text-[11px] text-subtle-foreground">{fullDate}</div>
      )}
    </div>
  );
}

export function HealthTrendsCard({
  metrics,
  loading,
  error,
  onRetry,
}: {
  metrics: DashboardMetricItem[];
  loading: boolean;
  error?: string | null;
  onRetry?: () => void;
}) {
  const uniqueMetrics = useMemo(() => {
    const seen = new Set<string>();
    const list: DashboardMetricItem[] = [];
    for (const m of metrics) {
      const key = m.metric_name.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        list.push(m);
      }
      if (list.length >= 5) break;
    }
    return list;
  }, [metrics]);

  const [selectedId, setSelectedId] = useState<string>("");
  const activeMetric =
    uniqueMetrics.find((m) => m.id === selectedId) ?? uniqueMetrics[0] ?? null;

  const [series, setSeries] = useState<SeriesPoint[]>([]);
  const [seriesLoading, setSeriesLoading] = useState(false);

  useEffect(() => {
    if (!activeMetric) {
      setSeries([]);
      return;
    }
    let cancelled = false;
    setSeriesLoading(true);
    metricsApi
      .series(activeMetric.id)
      .then((res) => {
        if (cancelled) return;
        const measurements: DashboardMetricItem[] = res.data?.measurements || [];
        setSeries(
          measurements.slice(-12).map((m) => ({
            date: m.measured_at ? format(new Date(m.measured_at), "d MMM") : "",
            fullDate: m.measured_at
              ? format(new Date(m.measured_at), "d MMM yyyy")
              : "",
            value: m.value,
          }))
        );
      })
      .catch(() => {
        if (!cancelled) setSeries([]);
      })
      .finally(() => {
        if (!cancelled) setSeriesLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [activeMetric?.id]);

  const zoneInfo = activeMetric
    ? getMetricZoneInfo(
        activeMetric.metric_name,
        activeMetric.value,
        activeMetric.unit
      )
    : null;

  const hasNormalBand =
    zoneInfo?.refLow !== undefined &&
    zoneInfo?.refHigh !== undefined &&
    Number.isFinite(zoneInfo.refLow) &&
    Number.isFinite(zoneInfo.refHigh) &&
    zoneInfo.refHigh > zoneInfo.refLow;

  const yDomain: [number | "auto", number | "auto"] = useMemo(() => {
    if (!hasNormalBand || !zoneInfo || series.length === 0) return ["auto", "auto"];
    const vals = series.map((s) => s.value);
    const minVal = Math.min(...vals, zoneInfo.refLow!);
    const maxVal = Math.max(...vals, zoneInfo.refHigh!);
    const pad = Math.max((maxVal - minVal) * 0.12, 1);
    return [Math.floor((minVal - pad) * 10) / 10, Math.ceil((maxVal + pad) * 10) / 10];
  }, [hasNormalBand, zoneInfo, series]);

  return (
    <Card>
      <CardHeader className="gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <CardTitle className="flex items-center gap-2 text-base">
              <Activity className="h-4 w-4 text-primary" aria-hidden="true" />
              <span>Health trends</span>
            </CardTitle>
            {activeMetric?.verification_status === "verified" && (
              <Badge
                variant="success"
                icon={<ShieldCheck className="h-3 w-3" />}
              >
                Verified
              </Badge>
            )}
          </div>
          {activeMetric ? (
            <CardDescription className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
              <span>{activeMetric.metric_name}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono font-medium text-foreground tabular-nums">
                {activeMetric.value} {activeMetric.unit}
              </span>
              {zoneInfo?.rangeText && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>Normal: {zoneInfo.rangeText}</span>
                </>
              )}
            </CardDescription>
          ) : (
            <CardDescription>
              Longitudinal measurements extracted from your reports
            </CardDescription>
          )}
        </div>

        {activeMetric && (
          <Link
            href={`/metrics/${activeMetric.id}`}
            className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-primary hover:underline no-underline"
          >
            <span>Details</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        )}
      </CardHeader>

      <CardContent className="space-y-4">
        {error ? (
          <Alert variant="destructive">
            <AlertTriangle className="h-4 w-4" aria-hidden="true" />
            <AlertDescription className="flex w-full items-center justify-between gap-2">
              <span>{error}</span>
              {onRetry && (
                <Button type="button" variant="secondary" size="sm" onClick={onRetry}>
                  Retry
                </Button>
              )}
            </AlertDescription>
          </Alert>
        ) : loading ? (
          <div className="space-y-3">
            <Skeleton className="h-9 w-72 max-w-full" />
            <Skeleton className="h-[220px] w-full" />
          </div>
        ) : !activeMetric ? (
          <EmptyState
            size="sm"
            icon={<Activity className="h-5 w-5" />}
            title="No health trends yet"
            description="Upload a lab report or log a metric to track changes over time."
          />
        ) : (
          <>
            {uniqueMetrics.length > 1 && (
              <Tabs
                defaultValue={activeMetric.id}
                value={activeMetric.id}
                onValueChange={setSelectedId}
              >
                <TabsList className="max-w-full overflow-x-auto">
                  {uniqueMetrics.map((m) => (
                    <TabsTrigger key={m.id} value={m.id}>
                      {m.metric_name}
                    </TabsTrigger>
                  ))}
                </TabsList>
              </Tabs>
            )}

            {seriesLoading ? (
              <Skeleton className="h-[220px] w-full" />
            ) : series.length < 2 ? (
              <EmptyState
                size="sm"
                icon={<Activity className="h-5 w-5" />}
                title="Not enough data for a trend"
                description="A second measurement for this metric will unlock the trend chart."
              />
            ) : (
              <div
                role="region"
                aria-label={`${activeMetric.metric_name} trend chart, latest value ${activeMetric.value} ${activeMetric.unit}`}
                className="h-[220px] w-full"
              >
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={series}
                    margin={{ top: 8, right: 12, left: 0, bottom: 0 }}
                  >
                    <CartesianGrid
                      vertical={false}
                      stroke="var(--border)"
                      strokeDasharray="3 3"
                    />
                    {hasNormalBand && zoneInfo && (
                      <ReferenceArea
                        y1={zoneInfo.refLow}
                        y2={zoneInfo.refHigh}
                        fill="var(--success)"
                        fillOpacity={0.08}
                        ifOverflow="extendDomain"
                      />
                    )}
                    <XAxis
                      dataKey="date"
                      tick={{ fontSize: 11, fill: "var(--subtle-foreground)" }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      domain={yDomain}
                      tick={{ fontSize: 11, fill: "var(--subtle-foreground)" }}
                      axisLine={false}
                      tickLine={false}
                      width={44}
                    />
                    <Tooltip
                      content={
                        <ChartTooltip
                          unit={activeMetric.unit}
                          metricName={activeMetric.metric_name}
                        />
                      }
                    />
                    <Area
                      type="monotone"
                      dataKey="value"
                      stroke="var(--chart-1)"
                      strokeWidth={1.5}
                      fill="var(--chart-1)"
                      fillOpacity={0.08}
                      dot={false}
                      activeDot={{
                        r: 4,
                        fill: "var(--chart-1)",
                        stroke: "var(--surface)",
                        strokeWidth: 2,
                      }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}
