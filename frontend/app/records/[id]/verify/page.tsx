"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Edit2,
  ExternalLink,
  FileText,
  Info,
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { metricsApi } from "@/lib/api";
import AppLayout from "@/components/AppLayout";
import {
  Alert,
  AlertDescription,
  Badge,
  Button,
  buttonVariants,
  Card,
  CardContent,
  EmptyState,
  Input,
  Label,
  PageHeader,
  Skeleton,
  toast,
  Toaster,
} from "@/components/ui";
import { cn } from "@/lib/utils";

interface Metric {
  id: string;
  metric_name: string;
  value: number;
  unit: string;
  raw_value: string;
  raw_unit: string;
  measured_at: string | null;
  confidence_score: number;
  verification_status: string;
  source_page: number | null;
  source_location: string | null;
  document_id: string;
  document_filename: string | null;
}

export default function VerificationCenterPage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const params = useParams();
  const docId = params.id as string;

  const [metrics, setMetrics] = useState<Metric[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState("");
  const [editUnit, setEditUnit] = useState("");
  const [editNotes, setEditNotes] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isLoading && !user) router.replace("/auth/login");
  }, [user, isLoading, router]);

  const loadUnverified = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await metricsApi.unverified();
      const all = res.data.items || [];
      const filtered =
        docId === "all"
          ? all
          : all.filter((m: Metric) => m.document_id === docId);
      setMetrics(filtered);
    } catch {
      setError("Unable to load values awaiting verification.");
    } finally {
      setLoading(false);
    }
  }, [docId]);

  useEffect(() => {
    if (user) loadUnverified();
  }, [user, loadUnverified]);

  const handleConfirm = async (metricId: string) => {
    setSaving(true);
    try {
      await metricsApi.verify(metricId, { action: "confirm" });
      setMetrics((prev) => prev.filter((m) => m.id !== metricId));
      toast.success("Value confirmed.");
    } catch {
      toast.error("Failed to confirm metric.");
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = async (metricId: string) => {
    setSaving(true);
    try {
      await metricsApi.verify(metricId, {
        action: "edit",
        value: parseFloat(editValue) || undefined,
        unit: editUnit || undefined,
        notes: editNotes || undefined,
      });
      setMetrics((prev) => prev.filter((m) => m.id !== metricId));
      setEditingId(null);
      toast.success("Value updated and verified.");
    } catch {
      toast.error("Failed to update metric.");
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (metric: Metric) => {
    setEditingId(metric.id);
    setEditValue(String(metric.value));
    setEditUnit(metric.unit);
    setEditNotes("");
  };

  if (isLoading || !user) return null;

  return (
    <AppLayout>
      <Toaster position="bottom-right" />

      <div className="mx-auto w-full max-w-[960px] space-y-6 px-4 py-6 lg:px-6">
        <PageHeader
          eyebrow={
            <Link
              href={docId === "all" ? "/records" : `/records/${docId}`}
              className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground no-underline"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{docId === "all" ? "Back to records" : "Back to report"}</span>
            </Link>
          }
          title="Data verification center"
          description="Review and confirm extracted values before they become part of your health record."
        />

        <Alert variant="info">
          <Info className="h-4 w-4" aria-hidden="true" />
          <AlertDescription>
            Every value extracted by AI starts unverified. Compare each value
            against your original document before confirming or editing it.
          </AlertDescription>
        </Alert>

        {error ? (
          <Alert variant="destructive">
            <AlertTriangle className="h-4 w-4" aria-hidden="true" />
            <AlertDescription className="flex w-full items-center justify-between gap-3">
              <span>{error}</span>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={loadUnverified}
              >
                Retry
              </Button>
            </AlertDescription>
          </Alert>
        ) : loading ? (
          <div className="space-y-3">
            <Skeleton className="h-28 w-full" />
            <Skeleton className="h-28 w-full" />
            <Skeleton className="h-28 w-full" />
          </div>
        ) : metrics.length === 0 ? (
          <EmptyState
            size="lg"
            icon={<CheckCircle2 className="h-6 w-6 text-success" />}
            title="All values verified"
            description="Every extracted value from this report has been confirmed."
            action={
              <Link
                href="/dashboard"
                className={cn(
                  buttonVariants({ variant: "primary", size: "md" }),
                  "no-underline"
                )}
              >
                Go to dashboard
              </Link>
            }
          />
        ) : (
          <div className="space-y-4">
            <p className="m-0 text-sm text-muted-foreground tabular-nums">
              {metrics.length} value{metrics.length === 1 ? "" : "s"} needing review
            </p>

            {metrics.map((metric) => (
              <Card key={metric.id}>
                <CardContent className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-start">
                  <div className="min-w-0 flex-1 space-y-2.5">
                    <div className="text-xs font-medium text-muted-foreground capitalize">
                      {metric.metric_name}
                    </div>

                    {editingId === metric.id ? (
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
                        <div className="space-y-1 sm:col-span-3">
                          <Label htmlFor={`val-${metric.id}`}>Value</Label>
                          <Input
                            id={`val-${metric.id}`}
                            type="number"
                            step="any"
                            value={editValue}
                            onChange={(e) => setEditValue(e.target.value)}
                          />
                        </div>
                        <div className="space-y-1 sm:col-span-3">
                          <Label htmlFor={`unit-${metric.id}`}>Unit</Label>
                          <Input
                            id={`unit-${metric.id}`}
                            value={editUnit}
                            onChange={(e) => setEditUnit(e.target.value)}
                          />
                        </div>
                        <div className="space-y-1 sm:col-span-6">
                          <Label htmlFor={`notes-${metric.id}`}>
                            Notes (optional)
                          </Label>
                          <Input
                            id={`notes-${metric.id}`}
                            value={editNotes}
                            onChange={(e) => setEditNotes(e.target.value)}
                            placeholder="Reason for edit..."
                          />
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-wrap items-baseline gap-2">
                        <span className="font-mono text-2xl font-semibold text-foreground tabular-nums">
                          {metric.value}
                        </span>
                        <span className="text-sm text-muted-foreground">
                          {metric.unit}
                        </span>
                        {metric.raw_value !== String(metric.value) && (
                          <span className="text-xs text-subtle-foreground tabular-nums">
                            (extracted: {metric.raw_value} {metric.raw_unit})
                          </span>
                        )}
                      </div>
                    )}

                    <div className="flex flex-wrap items-center gap-2 text-xs text-subtle-foreground">
                      <span>Source:</span>
                      <Link
                        href={`/records/${metric.document_id}`}
                        className="inline-flex items-center gap-1 font-medium text-primary hover:underline no-underline"
                      >
                        <FileText className="h-3 w-3" aria-hidden="true" />
                        <span>{metric.document_filename || "View report"}</span>
                        {metric.source_page && (
                          <span>· Page {metric.source_page}</span>
                        )}
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </Link>
                    </div>

                    {metric.confidence_score < 0.7 && (
                      <Badge
                        variant="warning"
                        icon={<AlertTriangle className="h-3 w-3" />}
                      >
                        Low confidence ({Math.round(metric.confidence_score * 100)}
                        %) — verify against original document
                      </Badge>
                    )}
                  </div>

                  <div className="flex shrink-0 flex-row gap-2 sm:flex-col">
                    {editingId === metric.id ? (
                      <>
                        <Button
                          type="button"
                          variant="primary"
                          size="sm"
                          disabled={saving}
                          onClick={() => handleEdit(metric.id)}
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Save edit</span>
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => setEditingId(null)}
                        >
                          Cancel
                        </Button>
                      </>
                    ) : (
                      <>
                        <Button
                          type="button"
                          variant="primary"
                          size="sm"
                          disabled={saving}
                          onClick={() => handleConfirm(metric.id)}
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Confirm</span>
                        </Button>
                        <Button
                          type="button"
                          variant="secondary"
                          size="sm"
                          onClick={() => startEdit(metric)}
                        >
                          <Edit2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Edit</span>
                        </Button>
                      </>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
