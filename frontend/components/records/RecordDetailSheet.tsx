"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Download, ExternalLink, FileText, Trash2 } from "lucide-react";
import { format } from "date-fns";
import { documentsApi, metricsApi } from "@/lib/api";
import {
  Badge,
  Button,
  buttonVariants,
  EmptyState,
  ScrollArea,
  Separator,
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  Skeleton,
} from "@/components/ui";
import {
  type RecordDocument,
  RecordStatusBadge,
} from "@/components/records/RecordsGrid";
import { cn } from "@/lib/utils";

interface ExtractedMetric {
  id: string;
  metric_name: string;
  value: number;
  unit: string;
  verification_status: string;
}

export function RecordDetailSheet({
  document: doc,
  open,
  onOpenChange,
  onDelete,
}: {
  document: RecordDocument | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onDelete: (doc: RecordDocument) => void;
}) {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [metrics, setMetrics] = useState<ExtractedMetric[]>([]);
  const [detailLoading, setDetailLoading] = useState(false);

  useEffect(() => {
    if (!open || !doc) return;
    let cancelled = false;
    setDetailLoading(true);
    setPreviewUrl(null);
    setMetrics([]);

    Promise.allSettled([
      documentsApi.getUrl(doc.id),
      metricsApi.list({ document_id: doc.id }),
    ])
      .then(([urlRes, metricsRes]) => {
        if (cancelled) return;
        if (urlRes.status === "fulfilled") {
          setPreviewUrl(urlRes.value.data?.url || null);
        }
        if (metricsRes.status === "fulfilled") {
          setMetrics(metricsRes.value.data?.items || []);
        }
      })
      .finally(() => {
        if (!cancelled) setDetailLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [open, doc?.id]);

  if (!doc) return null;

  const displayDate = doc.report_date
    ? format(new Date(doc.report_date), "d MMM yyyy")
    : format(new Date(doc.created_at), "d MMM yyyy");

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full sm:max-w-xl p-0">
        <SheetHeader className="border-b border-border px-6 py-4">
          <div className="flex items-start gap-3 pr-8">
            <span
              aria-hidden="true"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-md)] bg-primary-soft text-primary"
            >
              <FileText className="h-4 w-4" />
            </span>
            <div className="min-w-0 space-y-1">
              <SheetTitle className="truncate text-base font-semibold">
                {doc.original_filename}
              </SheetTitle>
              <SheetDescription className="flex flex-wrap items-center gap-2 text-xs">
                <span className="font-mono tabular-nums">{displayDate}</span>
                {doc.document_type && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="capitalize">
                      {doc.document_type.replace(/_/g, " ")}
                    </span>
                  </>
                )}
                <RecordStatusBadge status={doc.processing_status} />
              </SheetDescription>
            </div>
          </div>
        </SheetHeader>

        <ScrollArea className="flex-1 px-6 py-4">
          <div className="space-y-5">
            {/* Preview */}
            <div className="overflow-hidden rounded-[var(--radius-lg)] border border-border bg-surface-2">
              {detailLoading ? (
                <Skeleton className="h-56 w-full rounded-none" />
              ) : previewUrl ? (
                <iframe
                  src={previewUrl}
                  title={`Preview of ${doc.original_filename}`}
                  className="h-64 w-full border-0 bg-surface"
                />
              ) : (
                <EmptyState
                  size="sm"
                  icon={<FileText className="h-5 w-5" />}
                  title="Preview unavailable"
                  description="Open the full record page or download the original file."
                  className="border-0 rounded-none"
                />
              )}
            </div>

            {/* Metadata */}
            <dl className="grid grid-cols-2 gap-3 rounded-[var(--radius-lg)] border border-border bg-surface p-4 text-xs m-0">
              <div>
                <dt className="text-subtle-foreground">Uploaded</dt>
                <dd className="mt-0.5 font-mono font-medium text-foreground tabular-nums m-0">
                  {format(new Date(doc.created_at), "d MMM yyyy")}
                </dd>
              </div>
              <div>
                <dt className="text-subtle-foreground">File size</dt>
                <dd className="mt-0.5 font-mono font-medium text-foreground tabular-nums m-0">
                  {doc.file_size_bytes
                    ? `${(doc.file_size_bytes / 1024 / 1024).toFixed(1)} MB`
                    : "—"}
                </dd>
              </div>
              <div>
                <dt className="text-subtle-foreground">Extracted values</dt>
                <dd className="mt-0.5 font-mono font-medium text-foreground tabular-nums m-0">
                  {doc.extracted_values_count}
                </dd>
              </div>
              <div>
                <dt className="text-subtle-foreground">Verified</dt>
                <dd className="mt-0.5 font-mono font-medium text-foreground tabular-nums m-0">
                  {doc.verified_values_count}/{doc.extracted_values_count}
                </dd>
              </div>
            </dl>

            <Separator />

            {/* Extracted values */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="m-0 text-sm font-semibold text-foreground">
                  Extracted values ({metrics.length})
                </h3>
                <Link
                  href={`/records/${doc.id}/verify`}
                  className="text-xs font-medium text-primary hover:underline no-underline"
                >
                  Open verification center
                </Link>
              </div>

              {detailLoading ? (
                <div className="space-y-2">
                  <Skeleton className="h-12 w-full" />
                  <Skeleton className="h-12 w-full" />
                </div>
              ) : metrics.length === 0 ? (
                <p className="m-0 text-xs text-muted-foreground">
                  No extracted values returned for this document.
                </p>
              ) : (
                <ul className="divide-y divide-border rounded-[var(--radius-lg)] border border-border bg-surface list-none p-0 m-0">
                  {metrics.map((m) => (
                    <li
                      key={m.id}
                      className="flex items-center justify-between gap-3 px-4 py-2.5"
                    >
                      <div className="min-w-0">
                        <Link
                          href={`/metrics/${m.id}`}
                          className="block truncate text-sm font-medium text-foreground hover:text-primary hover:underline no-underline"
                        >
                          {m.metric_name}
                        </Link>
                        <div className="font-mono text-xs text-muted-foreground tabular-nums">
                          {m.value} {m.unit}
                        </div>
                      </div>
                      <Badge
                        variant={
                          m.verification_status === "verified"
                            ? "success"
                            : m.verification_status === "edited"
                              ? "info"
                              : "warning"
                        }
                        icon={
                          m.verification_status === "verified" ? (
                            <CheckCircle2 className="h-3 w-3" />
                          ) : undefined
                        }
                      >
                        {m.verification_status}
                      </Badge>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </ScrollArea>

        <SheetFooter className="flex-row flex-wrap items-center justify-between gap-2 border-t border-border px-6 py-4">
          <div className="flex items-center gap-2">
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
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Download</span>
              </a>
            )}
            <Button
              type="button"
              variant="destructive"
              size="sm"
              onClick={() => onDelete(doc)}
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Delete</span>
            </Button>
          </div>

          <Link
            href={`/records/${doc.id}`}
            className={cn(
              buttonVariants({ variant: "primary", size: "sm" }),
              "no-underline"
            )}
          >
            <span>Full details</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
