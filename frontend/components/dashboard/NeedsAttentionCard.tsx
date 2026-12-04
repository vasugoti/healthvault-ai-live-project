"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AlertTriangle, ArrowRight, CheckCircle2, ShieldAlert, TrendingUp } from "lucide-react";
import { format } from "date-fns";
import { metricsApi } from "@/lib/api";
import {
  detectSuddenChange,
  getMetricZoneInfo,
  type SuddenChangeAlert,
  type ZoneResult,
} from "@/lib/healthRanges";
import type { DashboardMetricItem } from "@/components/dashboard/HealthTrendsCard";
import {
  Alert,
  AlertDescription,
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  EmptyState,
  RangeBar,
  Skeleton,
} from "@/components/ui";

interface AttentionItem {
  metric: DashboardMetricItem;
  zoneInfo: ZoneResult;
  sudden: SuddenChangeAlert | null;
}

function stripLeadingSymbol(msg: string): string {
  return msg.replace(/^[^\w\d(]+/, "").trim();
}

export function NeedsAttentionCard({
  metrics,
  unverifiedCount,
  loading,
  error,
  onRetry,
}: {
  metrics: DashboardMetricItem[];
  unverifiedCount: number;
  loading: boolean;
  error?: string | null;
  onRetry: () => void;
}) {
  const [seriesMap, setSeriesMap] = useState<Record<string, DashboardMetricItem[]>>({});
  const [seriesFailed, setSeriesFailed] = useState(false);
  const [seriesChecking, setSeriesChecking] = useState(false);

  useEffect(() => {
    if (metrics.length === 0) {
      setSeriesMap({});
      setSeriesFailed(false);
      return;
    }
    let cancelled = false;
    setSeriesChecking(true);
    Promise.allSettled(
      metrics.map((m) =>
        metricsApi.series(m.id).then((res) => ({
          id: m.id,
          measurements: (res.data?.measurements || []) as DashboardMetricItem[],
        }))
      )
    )
      .then((results) => {
        if (cancelled) return;
        const next: Record<string, DashboardMetricItem[]> = {};
        for (const r of results) {
          if (r.status === "fulfilled") {
            next[r.value.id] = r.value.measurements;
          }
        }
        setSeriesFailed(results.some(r => r.status === "rejected"));
        setSeriesMap(next);
      })
      .finally(() => {
        if (!cancelled) setSeriesChecking(false);
      });

    return () => {
      cancelled = true;
    };
  }, [metrics]);

  const attentionItems: AttentionItem[] = [];
  for (const metric of metrics) {
    const zoneInfo = getMetricZoneInfo(metric.metric_name, metric.value, metric.unit);
    const series = seriesMap[metric.id] || [];
    let sudden: SuddenChangeAlert | null = null;

    if (series.length >= 2) {
      const prev = series[series.length - 2];
      const prevZone = getMetricZoneInfo(prev.metric_name, prev.value, prev.unit).zone;
      const prevDate = prev.measured_at
        ? format(new Date(prev.measured_at), "d MMM yyyy")
        : null;
      const detected = detectSuddenChange(
        metric.value,
        prev.value,
        prevDate,
        zoneInfo.zone,
        prevZone,
        metric.unit
      );
      if (detected.isSuddenChange) {
        sudden = detected;
      }
    }

    if (zoneInfo.zone !== "safe" || sudden) {
      attentionItems.push({ metric, zoneInfo, sudden });
    }
  }

  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between gap-2 space-y-0">
        <CardTitle className="flex items-center gap-2 text-base">
          <AlertTriangle className="h-4 w-4 text-warning" aria-hidden="true" />
          <span>Needs attention</span>
        </CardTitle>
        <Link
          href="/metrics"
          className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline no-underline"
        >
          <span>Metrics</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </CardHeader>

      <CardContent className="space-y-3">
        {unverifiedCount > 0 && !loading && (
          <Link
            href="/records"
            className="flex items-center justify-between gap-2 rounded-[var(--radius-md)] border border-warning/30 bg-warning-soft px-3 py-2 text-xs font-medium text-warning no-underline transition-colors hover:bg-warning/15"
          >
            <span className="flex items-center gap-2">
              <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>
                {unverifiedCount} extracted metric{unverifiedCount === 1 ? "" : "s"} awaiting verification
              </span>
            </span>
            <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          </Link>
        )}

        {error || seriesFailed ? (
          <Alert variant="destructive">
            <AlertTriangle className="h-4 w-4" aria-hidden="true" />
            <AlertDescription className="flex w-full items-center justify-between gap-2">
              <span>{error || "Unable to check reading history."}</span>
              <Button type="button" variant="secondary" size="sm" onClick={onRetry}>
                Retry
              </Button>
            </AlertDescription>
          </Alert>
        ) : loading || (metrics.length > 0 && seriesChecking && attentionItems.length === 0) ? (
          <div className="space-y-3">
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
          </div>
        ) : attentionItems.length === 0 ? (
          <EmptyState
            size="sm"
            icon={<CheckCircle2 className="h-5 w-5 text-success" />}
            title={metrics.length ? "Everything looks steady" : "No readings to review yet."}
            description={metrics.length ? "No out-of-range values or sudden metric shifts detected." : "Log a metric or upload a report to get started."}
          />
        ) : (
          <div className="space-y-3">
            {attentionItems.slice(0, 4).map(({ metric, zoneInfo, sudden }) => (
              <Link
                key={metric.id}
                href={`/metrics/${metric.id}`}
                className="block space-y-2 rounded-[var(--radius-md)] border border-border bg-surface p-3 no-underline transition-colors hover:border-border-strong hover:bg-surface-2/60"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="truncate text-sm font-medium text-foreground">
                      {metric.metric_name}
                    </div>
                    <div className="font-mono text-xs text-muted-foreground tabular-nums">
                      {metric.value} {metric.unit}
                    </div>
                  </div>
                  <Badge
                    variant={zoneInfo.zone === "danger" ? "danger" : "warning"}
                    icon={
                      zoneInfo.zone === "danger" ? (
                        <ShieldAlert className="h-3 w-3" />
                      ) : (
                        <AlertTriangle className="h-3 w-3" />
                      )
                    }
                  >
                    {zoneInfo.zone === "danger" ? "Out of range" : "Borderline"}
                  </Badge>
                </div>

                <RangeBar
                  value={metric.value}
                  zoneInfo={zoneInfo}
                  unit={metric.unit}
                  size="sm"
                />

                {sudden && (
                  <p className="flex items-start gap-1.5 text-xs text-warning m-0">
                    <TrendingUp className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{stripLeadingSymbol(sudden.message)}</span>
                  </p>
                )}
              </Link>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
