"use client";

import React from "react";
import Link from "next/link";
import { AlertTriangle, ArrowRight, FileText, Upload } from "lucide-react";
import { format } from "date-fns";
import {
  Alert,
  AlertDescription,
  Button,
  buttonVariants,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  EmptyState,
  Skeleton,
} from "@/components/ui";
import { recordType } from "./RecordTypesCard";
import { cn } from "@/lib/utils";

export interface DashboardDocumentItem {
  id: string;
  original_filename: string;
  document_type: string | null;
  processing_status: string;
  report_date: string | null;
  extracted_values_count: number;
  verified_values_count: number;
  created_at: string;
}

export function RecentRecordsCard({
  records,
  loading,
  error,
  onRetry,
}: {
  records: DashboardDocumentItem[];
  loading: boolean;
  error?: string | null;
  onRetry: () => void;
}) {
  return (
    <Card className="hv-recent">
      <CardHeader className="flex-row items-center justify-between gap-2 space-y-0">
        <CardTitle className="flex items-center gap-2 text-base">
          <FileText className="h-4 w-4 text-primary" aria-hidden="true" />
          <span>Recent records</span>
        </CardTitle>
        <Link
          href="/records"
          className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline no-underline"
        >
          <span>View all</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </CardHeader>

      <CardContent className="p-0 sm:p-0">
        {error ? (
          <div className="p-5">
            <Alert variant="destructive">
              <AlertTriangle className="h-4 w-4" aria-hidden="true" />
              <AlertDescription className="flex w-full items-center justify-between gap-2">
                <span>{error}</span>
                <Button type="button" variant="secondary" size="sm" onClick={onRetry}>
                  Retry
                </Button>
              </AlertDescription>
            </Alert>
          </div>
        ) : loading ? (
          <div className="space-y-3 p-5">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
        ) : records.length === 0 ? (
          <div className="p-5">
            <EmptyState
              size="sm"
              icon={<FileText className="h-5 w-5" />}
              title="No records yet"
              description="Upload a lab report, prescription, or scan to get started."
              action={
                <Link
                  href="/records"
                  className={cn(
                    buttonVariants({ variant: "primary", size: "sm" }),
                    "no-underline"
                  )}
                >
                  <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Upload record</span>
                </Link>
              }
            />
          </div>
        ) : (
          <table className="hv-records">
            <thead><tr><th>Record name</th><th>Type</th><th>Added</th></tr></thead>
            <tbody>{records.slice(0, 5).map(doc => {
              const type = recordType(doc.document_type);
              return <tr key={doc.id}>
                <td><Link href={`/records/${doc.id}`}><FileText size={16} aria-hidden="true"/>{doc.original_filename}</Link></td>
                <td><span className="hv-type-badge" data-type={type}>{type}</span></td>
                <td>{format(new Date(doc.created_at), "d MMM yyyy")}</td>
              </tr>;
            })}</tbody>
          </table>
        )}
      </CardContent>
    </Card>
  );
}
