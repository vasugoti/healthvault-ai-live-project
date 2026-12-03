"use client";

import React from "react";
import Link from "next/link";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Download,
  Eye,
  FileText,
  MoreVertical,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import { format } from "date-fns";
import {
  Badge,
  Button,
  Card,
  CardContent,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui";

export interface RecordDocument {
  id: string;
  original_filename: string;
  document_type: string | null;
  processing_status: string;
  report_date: string | null;
  lab_name?: string | null;
  doctor_name?: string | null;
  extracted_values_count: number;
  verified_values_count: number;
  created_at: string;
  file_size_bytes: number | null;
}

export function RecordStatusBadge({ status }: { status: string }) {
  if (status === "ready") {
    return (
      <Badge variant="success" icon={<CheckCircle2 className="h-3 w-3" />}>
        Ready
      </Badge>
    );
  }
  if (status === "failed") {
    return (
      <Badge variant="danger" icon={<AlertTriangle className="h-3 w-3" />}>
        Failed
      </Badge>
    );
  }
  return (
    <Badge variant="neutral" icon={<Clock className="h-3 w-3" />}>
      {status}
    </Badge>
  );
}

export function RecordsGrid({
  documents,
  onSelect,
  onDownload,
  onDelete,
}: {
  documents: RecordDocument[];
  onSelect: (doc: RecordDocument) => void;
  onDownload: (doc: RecordDocument) => void;
  onDelete: (doc: RecordDocument) => void;
}) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {documents.map((doc) => {
        const displayDate = doc.report_date
          ? format(new Date(doc.report_date), "d MMM yyyy")
          : format(new Date(doc.created_at), "d MMM yyyy");
        const isFullyVerified =
          doc.processing_status === "ready" &&
          doc.extracted_values_count > 0 &&
          doc.verified_values_count >= doc.extracted_values_count;

        return (
          <Card
            key={doc.id}
            className="flex flex-col justify-between transition-colors hover:border-border-strong"
          >
            <CardContent className="flex flex-1 flex-col justify-between gap-4 p-5">
              <div className="flex items-start justify-between gap-3">
                <button
                  type="button"
                  onClick={() => onSelect(doc)}
                  className="flex min-w-0 flex-1 items-start gap-3 border-0 bg-transparent p-0 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-[var(--radius-sm)]"
                >
                  <span
                    aria-hidden="true"
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-md)] bg-primary-soft text-primary"
                  >
                    <FileText className="h-5 w-5" />
                  </span>
                  <div className="min-w-0 flex-1 space-y-1">
                    <h3 className="m-0 line-clamp-2 text-sm font-semibold leading-5 text-foreground">
                      {doc.original_filename}
                    </h3>
                    <p className="m-0 truncate text-xs text-muted-foreground capitalize">
                      {doc.lab_name ||
                        (doc.document_type
                          ? doc.document_type.replace(/_/g, " ")
                          : "Medical document")}
                    </p>
                  </div>
                </button>

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-9 w-9 shrink-0"
                      aria-label={`Actions for ${doc.original_filename}`}
                    >
                      <MoreVertical className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="right">
                    <DropdownMenuItem onClick={() => onSelect(doc)}>
                      <Eye className="h-4 w-4" aria-hidden="true" />
                      <span>View details</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => onDownload(doc)}>
                      <Download className="h-4 w-4" aria-hidden="true" />
                      <span>Download</span>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      variant="destructive"
                      onClick={() => onDelete(doc)}
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                      <span>Delete</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>

              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-1.5">
                  {doc.document_type && (
                    <Badge variant="neutral" className="capitalize">
                      {doc.document_type.replace(/_/g, " ")}
                    </Badge>
                  )}
                  {isFullyVerified ? (
                    <span className="inline-flex items-center gap-1 rounded-[var(--radius-sm)] border border-[var(--color-verified-border)] bg-[var(--color-verified-bg)] px-2 py-0.5 text-xs font-medium text-[var(--color-verified-text)]">
                      <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                      Verified
                    </span>
                  ) : (
                    <RecordStatusBadge status={doc.processing_status} />
                  )}
                </div>

                <div className="flex items-center justify-between gap-2 border-t border-border pt-3 text-xs text-subtle-foreground">
                  <span className="font-mono tabular-nums">{displayDate}</span>
                  {doc.processing_status === "ready" && (
                    <span className="tabular-nums">
                      {doc.verified_values_count}/{doc.extracted_values_count} verified
                      {doc.verified_values_count < doc.extracted_values_count && (
                        <>
                          {" · "}
                          <Link
                            href={`/records/${doc.id}/verify`}
                            className="font-medium text-primary hover:underline no-underline"
                          >
                            Review
                          </Link>
                        </>
                      )}
                    </span>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
