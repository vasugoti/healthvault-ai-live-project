"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Download,
  Edit2,
  ExternalLink,
  FileText,
} from "lucide-react";
import { format } from "date-fns";
import { useAuth } from "@/lib/auth-context";
import { documentsApi, metricsApi } from "@/lib/api";
import AppLayout from "@/components/AppLayout";
import {
  Alert,
  AlertDescription,
  Badge,
  Button,
  buttonVariants,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  EmptyState,
  PageHeader,
  Skeleton,
} from "@/components/ui";
import { cn } from "@/lib/utils";

interface Metric {
  id: string;
  metric_name: string;
  metric_category: string;
  value: number;
  unit: string;
  raw_value: string;
  raw_unit: string;
  measured_at: string | null;
  confidence_score: number;
  verification_status: string;
  source_page: number | null;
  source_location: string | null;
  reference_range_low: number | null;
  reference_range_high: number | null;
  reference_range_unit: string | null;
}

interface DocumentDetail {
  id: string;
  original_filename: string;
  document_type: string | null;
  processing_status: string;
  report_date: string | null;
  lab_name: string | null;
  doctor_name: string | null;
  page_count: number | null;
  extracted_values_count: number;
  verified_values_count: number;
  created_at: string;
}

function VerificationBadge({ status }: { status: string }) {
  if (status === "verified") {
    return (
      <Badge variant="success" icon={<CheckCircle2 className="h-3 w-3" />}>
        Verified
      </Badge>
    );
  }
  if (status === "edited") {
    return (
      <Badge variant="info" icon={<Edit2 className="h-3 w-3" />}>
        Edited
      </Badge>
    );
  }
  return (
    <Badge variant="warning" icon={<AlertTriangle className="h-3 w-3" />}>
      Unverified
    </Badge>
  );
}

export default function RecordDetailPage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const params = useParams();
  const docId = params.id as string;

  const [doc, setDoc] = useState<DocumentDetail | null>(null);
  const [metrics, setMetrics] = useState<Metric[]>([]);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedMetric, setSelectedMetric] = useState<Metric | null>(null);

  useEffect(() => {
    if (!isLoading && !user) router.replace("/auth/login");
  }, [user, isLoading, router]);

  const loadRecord = useCallback(() => {
    if (!user || !docId) return;
    setLoading(true);
    setError(null);
    Promise.all([
      documentsApi.get(docId),
      metricsApi.list({ document_id: docId }),
      documentsApi.getUrl(docId),
    ])
      .then(([docRes, metricsRes, urlRes]) => {
        setDoc(docRes.data);
        setMetrics(metricsRes.data.items || []);
        setPreviewUrl(urlRes.data.url);
      })
      .catch(() => setError("Unable to load this record."))
      .finally(() => setLoading(false));
  }, [user, docId]);

  useEffect(() => {
    loadRecord();
  }, [loadRecord]);

  if (isLoading || !user) return null;

  const pendingCount = doc
    ? Math.max(0, doc.extracted_values_count - doc.verified_values_count)
    : 0;

  return (
    <AppLayout>
      <div className="mx-auto w-full max-w-[1280px] space-y-6 px-4 py-6 lg:px-6">
        {loading ? (
          <div className="space-y-6">
            <Skeleton className="h-12 w-72 max-w-full" />
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <Skeleton className="h-[560px] lg:col-span-7" />
              <Skeleton className="h-[560px] lg:col-span-5" />
            </div>
          </div>
        ) : error ? (
          <Alert variant="destructive">
            <AlertTriangle className="h-4 w-4" aria-hidden="true" />
            <AlertDescription className="flex w-full items-center justify-between gap-3">
              <span>{error}</span>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={loadRecord}
                >
                  Retry
                </Button>
                <Link
                  href="/records"
                  className={cn(
                    buttonVariants({ variant: "ghost", size: "sm" }),
                    "no-underline"
                  )}
                >
                  Back to records
                </Link>
              </div>
            </AlertDescription>
          </Alert>
        ) : !doc ? (
          <EmptyState
            icon={<FileText className="h-5 w-5" />}
            title="Record not found"
            description="This document may have been deleted."
            action={
              <Link
                href="/records"
                className={cn(
                  buttonVariants({ variant: "primary", size: "sm" }),
                  "no-underline"
                )}
              >
                Back to records
              </Link>
            }
          />
        ) : (
          <>
            <PageHeader
              eyebrow={
                <Link
                  href="/records"
                  className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground no-underline"
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Back to records</span>
                </Link>
              }
              title={doc.original_filename}
              description={
                [
                  doc.document_type
                    ? doc.document_type.replace(/_/g, " ")
                    : null,
                  doc.lab_name ? `Lab: ${doc.lab_name}` : null,
                  doc.doctor_name ? `Dr. ${doc.doctor_name}` : null,
                  doc.report_date
                    ? format(new Date(doc.report_date), "d MMM yyyy")
                    : null,
                ]
                  .filter(Boolean)
                  .join(" · ") || "Uploaded medical record"
              }
              actions={
                <>
                  {previewUrl && (
                    <a
                      href={previewUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      download={doc.original_filename}
                      className={cn(
                        buttonVariants({ variant: "secondary", size: "sm" }),
                        "no-underline"
                      )}
                    >
                      <Download className="h-4 w-4" aria-hidden="true" />
                      <span>Download</span>
                    </a>
                  )}
                  <Link
                    href={`/records/${docId}/verify`}
                    className={cn(
                      buttonVariants({ variant: "primary", size: "sm" }),
                      "no-underline"
                    )}
                  >
                    <span>Verify values ({pendingCount} pending)</span>
                  </Link>
                </>
              }
            />

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              {/* Document preview */}
              <Card className="flex min-h-[560px] flex-col overflow-hidden lg:col-span-7">
                <CardHeader className="flex-row items-center gap-2 space-y-0 py-3.5">
                  <FileText
                    className="h-4 w-4 text-muted-foreground"
                    aria-hidden="true"
                  />
                  <CardTitle className="text-sm">Document preview</CardTitle>
                </CardHeader>
                <CardContent className="flex flex-1 p-0">
                  {previewUrl ? (
                    <iframe
                      src={previewUrl}
                      title={`Preview of ${doc.original_filename}`}
                      className="min-h-[540px] w-full flex-1 border-0 bg-surface-2"
                    />
                  ) : (
                    <EmptyState
                      size="lg"
                      icon={<FileText className="h-5 w-5" />}
                      title="Preview not available"
                      description="The document preview could not be loaded."
                      className="flex-1 border-0 rounded-none"
                    />
                  )}
                </CardContent>
              </Card>

              {/* Extracted values */}
              <Card className="flex flex-col overflow-hidden lg:col-span-5">
                <CardHeader className="flex-row items-center justify-between gap-2 space-y-0 py-3.5">
                  <CardTitle className="text-sm">
                    Extracted values ({metrics.length})
                  </CardTitle>
                  <span className="font-mono text-xs text-subtle-foreground tabular-nums">
                    {doc.verified_values_count}/{doc.extracted_values_count}{" "}
                    verified
                  </span>
                </CardHeader>

                <CardContent className="flex-1 overflow-auto p-0">
                  {metrics.length === 0 ? (
                    <EmptyState
                      size="md"
                      icon={<FileText className="h-5 w-5" />}
                      title="No extracted values"
                      description="No values were extracted from this document."
                      className="border-0 rounded-none"
                    />
                  ) : (
                    <ul className="divide-y divide-border list-none p-0 m-0">
                      {metrics.map((metric) => {
                        const isSelected = selectedMetric?.id === metric.id;
                        return (
                          <li
                            key={metric.id}
                            className={cn(
                              "px-5 py-3.5 transition-colors",
                              isSelected
                                ? "bg-primary-soft/60"
                                : "hover:bg-surface-2/60"
                            )}
                          >
                            <button
                              type="button"
                              onClick={() =>
                                setSelectedMetric(isSelected ? null : metric)
                              }
                              className="flex w-full items-start justify-between gap-3 border-0 bg-transparent p-0 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"
                            >
                              <div className="min-w-0 space-y-1">
                                <div className="text-sm font-medium text-foreground">
                                  {metric.metric_name}
                                </div>
                                <div className="flex items-baseline gap-1.5">
                                  <span className="font-mono text-lg font-semibold text-foreground tabular-nums">
                                    {metric.value}
                                  </span>
                                  <span className="text-xs text-muted-foreground">
                                    {metric.unit}
                                  </span>
                                </div>
                                {metric.reference_range_low !== null && (
                                  <div className="font-mono text-xs text-subtle-foreground tabular-nums">
                                    Ref: {metric.reference_range_low}–
                                    {metric.reference_range_high}{" "}
                                    {metric.reference_range_unit}
                                  </div>
                                )}
                              </div>

                              <div className="flex shrink-0 flex-col items-end gap-1">
                                <VerificationBadge
                                  status={metric.verification_status}
                                />
                                {metric.confidence_score < 0.7 && (
                                  <span className="text-[11px] font-medium text-warning">
                                    Low confidence
                                  </span>
                                )}
                              </div>
                            </button>

                            {metric.source_page && (
                              <div className="mt-2 flex items-center gap-1.5 text-xs text-subtle-foreground">
                                <span>Source:</span>
                                <Badge variant="outline" className="gap-1">
                                  <span>
                                    Page {metric.source_page}
                                    {metric.source_location
                                      ? ` · ${metric.source_location}`
                                      : ""}
                                  </span>
                                  <ExternalLink
                                    className="h-2.5 w-2.5"
                                    aria-hidden="true"
                                  />
                                </Badge>
                              </div>
                            )}

                            {isSelected && (
                              <div className="mt-3 flex flex-wrap items-center gap-2">
                                <Link
                                  href={`/records/${docId}/verify?metric=${metric.id}`}
                                  className={cn(
                                    buttonVariants({
                                      variant: "primary",
                                      size: "sm",
                                    }),
                                    "no-underline"
                                  )}
                                >
                                  <CheckCircle2
                                    className="h-3.5 w-3.5"
                                    aria-hidden="true"
                                  />
                                  <span>Verify</span>
                                </Link>
                                <Link
                                  href={`/metrics/${metric.id}`}
                                  className={cn(
                                    buttonVariants({
                                      variant: "secondary",
                                      size: "sm",
                                    }),
                                    "no-underline"
                                  )}
                                >
                                  <span>View trend</span>
                                </Link>
                              </div>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </CardContent>
              </Card>
            </div>
          </>
        )}
      </div>
    </AppLayout>
  );
}
