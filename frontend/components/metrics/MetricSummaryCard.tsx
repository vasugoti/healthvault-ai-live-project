"use client";

import Link from "next/link";
import { format, isValid, parseISO } from "date-fns";
import { AlertTriangle, ArrowUpRight } from "lucide-react";
import { Badge, Card, CardContent, RangeBar } from "@/components/ui";
import { detectSuddenChange, getMetricZoneInfo } from "@/lib/healthRanges";
import { cn } from "@/lib/utils";
import { MetricSparkline } from "./MetricSparkline";
import {
  formatCategoryLabel,
  zoneToBadgeVariant,
  zoneTokenStyles,
  type MetricItem,
  type MetricSeriesMeta,
} from "./types";

export interface MetricSummaryCardProps {
  metric: MetricItem;
  seriesMeta?: MetricSeriesMeta;
}

export function MetricSummaryCard({
  metric,
  seriesMeta,
}: MetricSummaryCardProps) {
  const zoneInfo = getMetricZoneInfo(
    metric.metric_name,
    metric.value,
    metric.unit,
    seriesMeta?.refLow ?? metric.reference_range_low,
    seriesMeta?.refHigh ?? metric.reference_range_high
  );

  const prevZone =
    seriesMeta?.previousValue !== null && seriesMeta?.previousValue !== undefined
      ? getMetricZoneInfo(
          metric.metric_name,
          seriesMeta.previousValue,
          metric.unit,
          seriesMeta?.refLow ?? metric.reference_range_low,
          seriesMeta?.refHigh ?? metric.reference_range_high
        ).zone
      : null;

  const formattedPrevDate =
    seriesMeta?.previousDate && isValid(parseISO(seriesMeta.previousDate))
      ? format(parseISO(seriesMeta.previousDate), "MMM d, yyyy")
      : null;

  const suddenAlert = detectSuddenChange(
    metric.value,
    seriesMeta?.previousValue ?? null,
    formattedPrevDate,
    zoneInfo.zone,
    prevZone,
    metric.unit
  );

  const { cardAccentClass, valueColorClass } = zoneTokenStyles(zoneInfo.zone);
  const measuredDate = metric.measured_at ? parseISO(metric.measured_at) : null;
  const sparkValues = seriesMeta?.sparkValues?.length
    ? seriesMeta.sparkValues
    : [metric.value];

  return (
    <Link
      href={`/metrics/${metric.id}`}
      className="group block h-full no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-[var(--radius-lg)]"
    >
      <Card
        className={cn(
          "flex h-full flex-col justify-between transition-all duration-150 hover:border-border-strong hover:shadow-md",
          cardAccentClass
        )}
      >
        <CardContent className="flex h-full flex-col justify-between gap-4 p-5">
          {/* Header: Name + Category + Zone Badge */}
          <div className="flex items-start justify-between gap-2.5">
            <div className="min-w-0">
              <h2 className="truncate text-sm font-semibold leading-5 text-foreground group-hover:text-primary transition-colors">
                {metric.metric_name}
              </h2>
              <p className="text-xs text-subtle-foreground">
                {formatCategoryLabel(metric.metric_category)}
              </p>
            </div>
            <Badge
              variant={zoneToBadgeVariant(zoneInfo.zone)}
              withDot
              className="shrink-0"
            >
              {zoneInfo.label}
            </Badge>
          </div>

          {/* Value (24px mono) + Sparkline */}
          <div className="flex items-end justify-between gap-3">
            <div className="flex items-baseline gap-1.5 min-w-0">
              <span
                className={cn(
                  "font-mono text-2xl font-semibold leading-8 tracking-tight tabular-nums",
                  valueColorClass
                )}
              >
                {metric.value}
              </span>
              <span className="truncate text-xs font-medium text-muted-foreground">
                {metric.unit}
              </span>
            </div>

            <MetricSparkline values={sparkValues} zone={zoneInfo.zone} />
          </div>

          {/* Range bar */}
          <RangeBar
            size="sm"
            value={metric.value}
            zoneInfo={zoneInfo}
            unit={metric.unit}
          />

          {/* Sudden change badge + Footer date */}
          <div className="space-y-2 border-t border-border/70 pt-3">
            {suddenAlert.isSuddenChange && (
              <Badge
                variant={
                  suddenAlert.urgency === "critical" ? "danger" : "warning"
                }
                icon={<AlertTriangle className="h-3 w-3" />}
                className="w-fit"
              >
                Sudden change (
                {suddenAlert.pctChange > 0 ? "+" : ""}
                {suddenAlert.pctChange.toFixed(0)}%)
              </Badge>
            )}

            <div className="flex items-center justify-between gap-2 text-xs text-subtle-foreground">
              <span className="font-mono">
                {measuredDate && isValid(measuredDate)
                  ? `Updated ${format(measuredDate, "d MMM yyyy")}`
                  : "Date unknown"}
              </span>
              <span className="inline-flex items-center gap-1 font-medium text-primary opacity-85 transition-opacity group-hover:opacity-100">
                Details
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
