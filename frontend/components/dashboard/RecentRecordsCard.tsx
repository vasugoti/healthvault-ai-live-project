"use client";

import React from "react";
import Link from "next/link";
import { AlertTriangle, ArrowRight, CheckCircle2, Clock, FileText, Upload } from "lucide-react";
import { format } from "date-fns";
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
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui";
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

function RecordStatusBadge({ status }: { status: string }) {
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
    <Card>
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

      <CardContent className="p-0">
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
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="pl-5">Record</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Date</TableHead>
                <TableHead className="pr-5 text-right">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {records.slice(0, 5).map((doc) => {
                const displayDate = doc.report_date
                  ? format(new Date(doc.report_date), "d MMM yyyy")
                  : format(new Date(doc.created_at), "d MMM yyyy");

                return (
                  <TableRow key={doc.id}>
                    <TableCell className="max-w-[220px] pl-5 font-medium">
                      <Link
                        href={`/records/${doc.id}`}
                        className="block truncate text-foreground hover:text-primary hover:underline no-underline"
                      >
                        {doc.original_filename}
                      </Link>
                    </TableCell>
                    <TableCell className="text-muted-foreground capitalize">
                      {(doc.document_type || "Document").replace(/_/g, " ")}
                    </TableCell>
                    <TableCell className="font-mono text-xs text-muted-foreground tabular-nums">
                      {displayDate}
                    </TableCell>
                    <TableCell className="pr-5 text-right">
                      <RecordStatusBadge status={doc.processing_status} />
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}
