"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Activity, AlertCircle, Info, Plus, Upload } from "lucide-react";
import AddMetricModal from "@/components/AddMetricModal";
import AppLayout from "@/components/AppLayout";
import { MetricSummaryCard } from "@/components/metrics/MetricSummaryCard";
import {
  formatCategoryLabel,
  type MeasurementItem,
  type MetricItem,
  type MetricSeriesMeta,
} from "@/components/metrics/types";
import {
  Alert,
  AlertDescription,
  AlertTitle,
  Badge,
  Button,
  EmptyState,
  PageHeader,
  Skeleton,
  Tabs,
  TabsList,
  TabsTrigger,
  buttonVariants,
} from "@/components/ui";
import { metricsApi } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";

function buildSeriesMeta(measurements: MeasurementItem[]): MetricSeriesMeta {
  const ordered = [...measurements].sort((a, b) => {
    const tA = a.measured_at ? new Date(a.measured_at).getTime() : 0;
    const tB = b.measured_at ? new Date(b.measured_at).getTime() : 0;
    return tA - tB;
  });

  const sparkValues = ordered.slice(-10).map((m) => m.value);
  const newest = ordered[ordered.length - 1];
  const prev = ordered.length >= 2 ? ordered[ordered.length - 2] : undefined;

  return {
    sparkValues,
    previousValue: prev ? prev.value : null,
    previousDate: prev ? prev.measured_at : null,
    refLow: newest?.reference_range_low ?? null,
    refHigh: newest?.reference_range_high ?? null,
  };
}

export default function MetricsPage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  const [metrics, setMetrics] = useState<MetricItem[]>([]);
  const [seriesByMetricId, setSeriesByMetricId] = useState<
    Record<string, MetricSeriesMeta>
  >({});
  const [unverifiedCount, setUnverifiedCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    if (!isLoading && !user) router.replace("/auth/login");
  }, [user, isLoading, router]);

  const loadMetrics = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const [metricsRes, unverifiedRes] = await Promise.all([
        metricsApi.list(),
        metricsApi.unverified(),
      ]);
      const items: MetricItem[] = metricsRes.data.items || [];
      setMetrics(items);
      setUnverifiedCount(unverifiedRes.data.total || 0);

      if (items.length > 0) {
        const seriesResults = await Promise.allSettled(
          items.map(async (item) => {
            const res = await metricsApi.getSeries(item.id);
            return {
              id: item.id,
              meta: buildSeriesMeta(res?.measurements || []),
            };
          })
        );

        const nextMap: Record<string, MetricSeriesMeta> = {};
        for (const result of seriesResults) {
          if (result.status === "fulfilled") {
            nextMap[result.value.id] = result.value.meta;
          }
        }
        setSeriesByMetricId(nextMap);
      } else {
        setSeriesByMetricId({});
      }
    } catch {
      setError("We couldn't load your health metrics right now. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user) {
      loadMetrics();
    }
  }, [user, loadMetrics]);

  const categories = useMemo(() => {
    const unique = Array.from(
      new Set(metrics.map((m) => m.metric_category).filter(Boolean))
    );
    return unique;
  }, [metrics]);

  useEffect(() => {
    if (activeCategory !== "all" && !categories.includes(activeCategory)) {
      setActiveCategory("all");
    }
  }, [activeCategory, categories]);

  const visibleMetrics = useMemo(() => {
    if (activeCategory === "all") return metrics;
    return metrics.filter((m) => m.metric_category === activeCategory);
  }, [metrics, activeCategory]);

  if (isLoading || !user) return null;

  return (
    <AppLayout>
      <div className="mx-auto max-w-6xl space-y-6">
        <PageHeader
          title="Health Metrics"
          description={
            <span className="inline-flex flex-wrap items-center gap-2">
              <span>
                {metrics.length} metric{metrics.length !== 1 ? "s" : ""} tracked
              </span>
              {unverifiedCount > 0 && (
                <Badge variant="warning" withDot>
                  {unverifiedCount} unverified
                </Badge>
              )}
            </span>
          }
          actions={
            <Button
              type="button"
              variant="primary"
              onClick={() => setIsModalOpen(true)}
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add metric
            </Button>
          }
        />

        {loading ? (
          <div
            className="space-y-5"
            aria-busy="true"
            aria-label="Loading health metrics"
          >
            <Skeleton className="h-10 w-80 max-w-full rounded-[var(--radius-lg)]" />
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="rounded-[var(--radius-lg)] border border-border bg-surface p-5 space-y-4"
                >
                  <div className="flex items-start justify-between">
                    <div className="space-y-1.5">
                      <Skeleton className="h-4 w-36" />
                      <Skeleton className="h-3 w-16" />
                    </div>
                    <Skeleton className="h-5 w-20 rounded-[var(--radius-sm)]" />
                  </div>
                  <div className="flex items-end justify-between">
                    <Skeleton className="h-8 w-24" />
                    <Skeleton className="h-7 w-20" />
                  </div>
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-3 w-28" />
                </div>
              ))}
            </div>
          </div>
        ) : error ? (
          <Alert variant="danger">
            <AlertCircle className="h-4 w-4" aria-hidden="true" />
            <AlertTitle>Unable to load metrics</AlertTitle>
            <AlertDescription className="space-y-3">
              <p>{error}</p>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={loadMetrics}
              >
                Try again
              </Button>
            </AlertDescription>
          </Alert>
        ) : metrics.length === 0 ? (
          <EmptyState
            size="lg"
            icon={<Activity className="h-5 w-5" />}
            title="No metrics yet"
            description="Upload a lab report or add a manual reading to track your health trends over time."
            action={
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                <Button
                  type="button"
                  variant="primary"
                  onClick={() => setIsModalOpen(true)}
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  Add metric
                </Button>
                <Link
                  href="/records"
                  className={buttonVariants({ variant: "secondary" })}
                >
                  <Upload className="h-4 w-4" aria-hidden="true" />
                  Upload a report
                </Link>
              </div>
            }
          />
        ) : (
          <div className="space-y-5">
            {categories.length > 1 && (
              <Tabs
                defaultValue="all"
                value={activeCategory}
                onValueChange={setActiveCategory}
              >
                <TabsList className="flex w-full flex-wrap justify-start sm:w-fit">
                  <TabsTrigger value="all">
                    All ({metrics.length})
                  </TabsTrigger>
                  {categories.map((cat) => {
                    const count = metrics.filter(
                      (m) => m.metric_category === cat
                    ).length;
                    return (
                      <TabsTrigger key={cat} value={cat}>
                        {formatCategoryLabel(cat)} ({count})
                      </TabsTrigger>
                    );
                  })}
                </TabsList>
              </Tabs>
            )}

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {visibleMetrics.map((metric) => (
                <MetricSummaryCard
                  key={metric.id}
                  metric={metric}
                  seriesMeta={seriesByMetricId[metric.id]}
                />
              ))}
            </div>

            <p className="flex items-center gap-1.5 text-xs text-subtle-foreground">
              <Info className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>
                Reference ranges are general adult ranges. Talk to your doctor
                about your results.
              </span>
            </p>
          </div>
        )}

        <AddMetricModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSuccess={loadMetrics}
        />
      </div>
    </AppLayout>
  );
}
