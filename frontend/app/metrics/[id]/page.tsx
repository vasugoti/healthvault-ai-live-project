"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { format, isValid, parseISO } from "date-fns";
import {
  Activity,
  AlertCircle,
  ArrowLeft,
  Edit2,
  FileText,
  Info,
  Lightbulb,
  Plus,
  ShieldAlert,
  Trash2,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { toast } from "sonner";
import AddMetricModal from "@/components/AddMetricModal";
import AppLayout from "@/components/AppLayout";
import {
  MetricTrendChart,
  type MetricChartPoint,
} from "@/components/metrics/MetricTrendChart";
import {
  formatCategoryLabel,
  stripAlertEmojis,
  zoneToBadgeVariant,
  type MeasurementItem,
  type MetricSeriesResponse,
} from "@/components/metrics/types";
import {
  Alert,
  AlertDescription,
  AlertTitle,
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  EmptyState,
  PageHeader,
  RangeBar,
  Skeleton,
  StatCard,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Toaster,
  buttonVariants,
} from "@/components/ui";
import { metricsApi } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { detectSuddenChange, getMetricZoneInfo } from "@/lib/healthRanges";

export default function MetricDetailPage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const params = useParams();
  const metricId = params.id as string;

  const [data, setData] = useState<MetricSeriesResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMeasurement, setEditingMeasurement] =
    useState<MeasurementItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<MeasurementItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadSeries = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await metricsApi.getSeries(metricId);
      setData(res);
    } catch {
      setError("We couldn't load this metric series right now.");
    } finally {
      setLoading(false);
    }
  }, [metricId]);

  useEffect(() => {
    if (!isLoading && !user) router.push("/auth/login");
  }, [user, isLoading, router]);

  useEffect(() => {
    if (user) {
      loadSeries();
    }
  }, [user, loadSeries]);

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await metricsApi.delete(deleteTarget.id);
      toast.success("Measurement deleted.");
      setDeleteTarget(null);
      loadSeries();
    } catch {
      toast.error("Failed to delete measurement.");
    } finally {
      setDeleting(false);
    }
  };

  const handleOpenEdit = (m: MeasurementItem) => {
    setEditingMeasurement({
      ...m,
      metric_name: data?.metric_name || "",
      metric_category: data?.metric_category || "vital",
    });
    setIsModalOpen(true);
  };

  const handleOpenNew = () => {
    setEditingMeasurement(null);
    setIsModalOpen(true);
  };

  const sortedMeasurements = useMemo(() => {
    if (!data?.measurements) return [];
    return [...data.measurements].sort((a, b) => {
      const dA = a.measured_at ? new Date(a.measured_at).getTime() : 0;
      const dB = b.measured_at ? new Date(b.measured_at).getTime() : 0;
      return dB - dA;
    });
  }, [data?.measurements]);

  const chartData: MetricChartPoint[] = useMemo(() => {
    if (!data?.measurements) return [];
    return [...data.measurements]
      .filter((m) => m.measured_at && isValid(parseISO(m.measured_at)))
      .sort(
        (a, b) =>
          new Date(a.measured_at!).getTime() -
          new Date(b.measured_at!).getTime()
      )
      .map((m) => {
        const parsed = parseISO(m.measured_at!);
        return {
          id: m.id,
          date: format(parsed, "MMM d, yy"),
          fullDate: format(parsed, "MMM d, yyyy · h:mm a"),
          value: m.value,
        };
      });
  }, [data?.measurements]);

  if (isLoading || !user) return null;

  if (loading) {
    return (
      <AppLayout>
        <div
          className="mx-auto max-w-5xl space-y-6"
          aria-busy="true"
          aria-label="Loading metric details"
        >
          <div className="space-y-2">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-8 w-64" />
          </div>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton
                key={i}
                className="h-28 rounded-[var(--radius-lg)]"
              />
            ))}
          </div>
          <Skeleton className="h-40 rounded-[var(--radius-lg)]" />
          <Skeleton className="h-80 rounded-[var(--radius-lg)]" />
        </div>
      </AppLayout>
    );
  }

  if (error) {
    return (
      <AppLayout>
        <div className="mx-auto max-w-5xl space-y-6">
          <Link
            href="/metrics"
            className={buttonVariants({ variant: "ghost", size: "sm" })}
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to metrics
          </Link>
          <Alert variant="danger">
            <AlertCircle className="h-4 w-4" aria-hidden="true" />
            <AlertTitle>Unable to load metric</AlertTitle>
            <AlertDescription className="space-y-3">
              <p>{error}</p>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={loadSeries}
              >
                Try again
              </Button>
            </AlertDescription>
          </Alert>
        </div>
      </AppLayout>
    );
  }

  if (!data) {
    return (
      <AppLayout>
        <div className="mx-auto max-w-5xl space-y-6">
          <EmptyState
            icon={<Activity className="h-5 w-5" />}
            title="Metric not found"
            description="This metric entry is no longer available."
            action={
              <Link
                href="/metrics"
                className={buttonVariants({ variant: "primary" })}
              >
                Back to metrics
              </Link>
            }
          />
        </div>
      </AppLayout>
    );
  }

  const { summary } = data;
  const latestM = sortedMeasurements[0];
  const prevM = sortedMeasurements[1];

  const zoneInfo = getMetricZoneInfo(
    data.metric_name,
    summary.latest_value ?? 0,
    data.unit,
    latestM?.reference_range_low,
    latestM?.reference_range_high
  );

  const prevZone = prevM
    ? getMetricZoneInfo(
        data.metric_name,
        prevM.value,
        data.unit,
        prevM.reference_range_low,
        prevM.reference_range_high
      ).zone
    : null;

  const prevFormattedDate =
    prevM?.measured_at && isValid(parseISO(prevM.measured_at))
      ? format(parseISO(prevM.measured_at), "MMM d, yyyy")
      : null;

  const suddenAlert = detectSuddenChange(
    summary.latest_value ?? 0,
    prevM?.value ?? null,
    prevFormattedDate,
    zoneInfo.zone,
    prevZone,
    data.unit
  );

  const change =
    summary.first_value !== null && summary.latest_value !== null
      ? summary.latest_value - summary.first_value
      : null;
  const changePct =
    summary.first_value && change !== null
      ? (change / summary.first_value) * 100
      : null;

  const firstDateLabel =
    summary.first_measured_at && isValid(parseISO(summary.first_measured_at))
      ? format(parseISO(summary.first_measured_at), "MMM yyyy")
      : "first";
  const latestDateLabel =
    summary.latest_measured_at && isValid(parseISO(summary.latest_measured_at))
      ? format(parseISO(summary.latest_measured_at), "MMM yyyy")
      : "latest";

  return (
    <AppLayout>
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="space-y-3">
          <Link
            href="/metrics"
            className={buttonVariants({ variant: "ghost", size: "sm" })}
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Metrics
          </Link>

          <PageHeader
            spacing="compact"
            title={
              <span className="inline-flex flex-wrap items-center gap-2.5">
                <span>{data.metric_name}</span>
                <Badge variant="neutral">
                  {formatCategoryLabel(data.metric_category)}
                </Badge>
              </span>
            }
            description={`${summary.count} measurement${summary.count !== 1 ? "s" : ""} recorded`}
            actions={
              <Button type="button" variant="primary" onClick={handleOpenNew}>
                <Plus className="h-4 w-4" aria-hidden="true" />
                Add measurement
              </Button>
            }
          />
        </div>

        {suddenAlert.isSuddenChange && (
          <Alert
            variant={
              suddenAlert.urgency === "critical" ? "danger" : "warning"
            }
          >
            <ShieldAlert className="h-4 w-4" aria-hidden="true" />
            <AlertTitle>
              {suddenAlert.urgency === "critical"
                ? "Critical alert: sudden limit shift detected"
                : "Warning: significant change detected"}
            </AlertTitle>
            <AlertDescription>
              {stripAlertEmojis(suddenAlert.message)}
            </AlertDescription>
          </Alert>
        )}

        {/* Summary KPI row */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            label="Latest Reading"
            value={
              summary.latest_value !== null ? (
                <span className="inline-flex items-baseline gap-1.5">
                  <span>{summary.latest_value}</span>
                  <span className="font-sans text-xs font-medium text-muted-foreground">
                    {data.unit}
                  </span>
                </span>
              ) : (
                "—"
              )
            }
            delta={zoneInfo.label}
            deltaTone={zoneToBadgeVariant(zoneInfo.zone)}
          />
          <StatCard
            label="First Reading"
            value={
              summary.first_value !== null ? (
                <span className="inline-flex items-baseline gap-1.5">
                  <span>{summary.first_value}</span>
                  <span className="font-sans text-xs font-medium text-muted-foreground">
                    {data.unit}
                  </span>
                </span>
              ) : (
                "—"
              )
            }
            footnote={firstDateLabel}
          />
          <StatCard
            label="Lowest Recorded"
            value={
              summary.min_value !== null ? (
                <span className="inline-flex items-baseline gap-1.5">
                  <span>{summary.min_value}</span>
                  <span className="font-sans text-xs font-medium text-muted-foreground">
                    {data.unit}
                  </span>
                </span>
              ) : (
                "—"
              )
            }
          />
          <StatCard
            label="Highest Recorded"
            value={
              summary.max_value !== null ? (
                <span className="inline-flex items-baseline gap-1.5">
                  <span>{summary.max_value}</span>
                  <span className="font-sans text-xs font-medium text-muted-foreground">
                    {data.unit}
                  </span>
                </span>
              ) : (
                "—"
              )
            }
          />
        </div>

        {/* Reference-range explanation & guidance */}
        <Card>
          <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <CardTitle className="text-base">
                Reference range &amp; clinical guidance
              </CardTitle>
              <CardDescription>{zoneInfo.description}</CardDescription>
            </div>
            <Badge variant={zoneToBadgeVariant(zoneInfo.zone)} withDot>
              {zoneInfo.label}
            </Badge>
          </CardHeader>

          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 md:items-center">
              <div className="space-y-2">
                <div className="text-xs font-medium text-muted-foreground">
                  Current placement ({zoneInfo.rangeText})
                </div>
                <RangeBar
                  value={summary.latest_value ?? 0}
                  zoneInfo={zoneInfo}
                  unit={data.unit}
                />
              </div>

              <div className="rounded-[var(--radius-md)] border border-border bg-surface-2/60 p-3.5 space-y-1.5">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
                  <Lightbulb
                    className="h-3.5 w-3.5 text-primary"
                    aria-hidden="true"
                  />
                  Guidance
                </div>
                <p className="text-[13px] leading-5 text-muted-foreground">
                  {zoneInfo.actionTip}
                </p>
              </div>
            </div>

            {change !== null && sortedMeasurements.length > 1 && (
              <div className="flex items-center gap-2.5 rounded-[var(--radius-md)] border border-border bg-surface-2/40 px-3.5 py-2.5 text-xs text-muted-foreground">
                {change >= 0 ? (
                  <TrendingUp
                    className="h-4 w-4 shrink-0 text-success"
                    aria-hidden="true"
                  />
                ) : (
                  <TrendingDown
                    className="h-4 w-4 shrink-0 text-danger"
                    aria-hidden="true"
                  />
                )}
                <span>
                  <strong className="font-medium text-foreground">
                    {data.metric_name}
                  </strong>{" "}
                  has {change > 0 ? "increased" : change < 0 ? "decreased" : "remained unchanged"}
                  {change !== 0 && (
                    <>
                      {" "}
                      by{" "}
                      <strong className="font-mono font-semibold text-foreground">
                        {Math.abs(change).toFixed(2)} {data.unit}
                      </strong>
                      {changePct !== null && ` (${Math.abs(changePct).toFixed(1)}%)`}
                    </>
                  )}{" "}
                  from {firstDateLabel} to {latestDateLabel}.
                </span>
              </div>
            )}

            <p className="flex items-center gap-1.5 text-xs text-subtle-foreground">
              <Info className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>
                Reference ranges are general adult ranges. Talk to your doctor
                about your results.
              </span>
            </p>
          </CardContent>
        </Card>

        {/* Full Trend Chart */}
        <MetricTrendChart
          data={chartData}
          unit={data.unit}
          zoneInfo={zoneInfo}
        />

        {/* Measurement History Table */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-4">
            <div>
              <CardTitle className="text-base">Measurement history</CardTitle>
              <CardDescription>
                All recorded entries for {data.metric_name}
              </CardDescription>
            </div>
            <Badge variant="neutral" className="font-mono">
              {sortedMeasurements.length} reading
              {sortedMeasurements.length !== 1 ? "s" : ""}
            </Badge>
          </CardHeader>

          <CardContent className="p-0">
            {sortedMeasurements.length === 0 ? (
              <div className="p-6">
                <EmptyState
                  size="sm"
                  icon={<Activity className="h-4 w-4" />}
                  title="No measurements recorded"
                  description="Add a reading to begin tracking history."
                />
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow className="bg-surface-2/60 hover:bg-surface-2/60">
                    <TableHead className="ps-5">Date</TableHead>
                    <TableHead>Value</TableHead>
                    <TableHead>Status zone</TableHead>
                    <TableHead>Source document</TableHead>
                    <TableHead>Notes</TableHead>
                    <TableHead className="pe-5 text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sortedMeasurements.map((m) => {
                    const mZone = getMetricZoneInfo(
                      data.metric_name,
                      m.value,
                      data.unit,
                      m.reference_range_low,
                      m.reference_range_high
                    );
                    const mDate =
                      m.measured_at && isValid(parseISO(m.measured_at))
                        ? format(parseISO(m.measured_at), "MMM d, yyyy · h:mm a")
                        : "—";

                    return (
                      <TableRow key={m.id}>
                        <TableCell className="ps-5 font-mono text-xs text-muted-foreground">
                          {mDate}
                        </TableCell>
                        <TableCell className="font-mono font-semibold tabular-nums">
                          {m.value}{" "}
                          <span className="font-sans text-xs font-normal text-muted-foreground">
                            {data.unit}
                          </span>
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={zoneToBadgeVariant(mZone.zone)}
                            withDot
                          >
                            {mZone.label}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {m.document_id ? (
                            <Link
                              href={`/records/${m.document_id}`}
                              className="inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:underline"
                            >
                              <FileText
                                className="h-3.5 w-3.5 shrink-0"
                                aria-hidden="true"
                              />
                              <span className="max-w-[200px] truncate">
                                {m.document_filename || "View record"}
                              </span>
                            </Link>
                          ) : (
                            <span className="text-xs text-subtle-foreground">
                              Manual entry
                            </span>
                          )}
                        </TableCell>
                        <TableCell className="max-w-[240px] whitespace-normal text-xs text-muted-foreground">
                          {m.notes || "—"}
                        </TableCell>
                        <TableCell className="pe-5 text-right">
                          <div className="inline-flex items-center justify-end gap-1">
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              aria-label="Edit reading"
                              title="Edit reading"
                              className="h-8 w-8 text-muted-foreground hover:text-primary"
                              onClick={() => handleOpenEdit(m)}
                            >
                              <Edit2 className="h-3.5 w-3.5" />
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              aria-label="Delete reading"
                              title="Delete reading"
                              className="h-8 w-8 text-muted-foreground hover:text-danger"
                              onClick={() => setDeleteTarget(m)}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        <AddMetricModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSuccess={loadSeries}
          editMetric={
            editingMeasurement
              ? {
                  id: editingMeasurement.id,
                  metric_name: data.metric_name,
                  metric_category: data.metric_category || "vital",
                  value: editingMeasurement.value,
                  unit: editingMeasurement.unit,
                  measured_at: editingMeasurement.measured_at,
                  reference_range_low: editingMeasurement.reference_range_low,
                  reference_range_high: editingMeasurement.reference_range_high,
                  notes: editingMeasurement.notes,
                }
              : null
          }
          presetMetric={
            !editingMeasurement
              ? {
                  metric_name: data.metric_name,
                  metric_category: data.metric_category || "vital",
                  unit: data.unit,
                }
              : null
          }
        />

        {/* Delete measurement confirmation Dialog */}
        <Dialog
          open={Boolean(deleteTarget)}
          onOpenChange={(open) => {
            if (!open && !deleting) setDeleteTarget(null);
          }}
        >
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Delete measurement?</DialogTitle>
              <DialogDescription>
                {deleteTarget &&
                  `This will permanently remove the ${deleteTarget.value} ${data.unit} reading for ${data.metric_name}.`}
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button
                type="button"
                variant="secondary"
                onClick={() => setDeleteTarget(null)}
                disabled={deleting}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="destructive"
                onClick={handleConfirmDelete}
                isLoading={deleting}
              >
                {deleting ? "Deleting..." : "Delete"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Toaster position="bottom-right" />
      </div>
    </AppLayout>
  );
}
