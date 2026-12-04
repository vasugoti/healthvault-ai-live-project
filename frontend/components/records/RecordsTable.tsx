"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpDown, Download, Eye, FileText, MoreVertical, Trash2 } from "lucide-react";
import { format } from "date-fns";
import {
  Badge,
  Button,
  Card,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui";
import {
  type RecordDocument,
  RecordStatusBadge,
} from "@/components/records/RecordsGrid";

export type SortColumn = "name" | "type" | "date" | "status";
export type SortDirection = "asc" | "desc";

export function RecordsTable({
  documents,
  sortColumn,
  sortDirection,
  onToggleSort,
  onSelect,
  onDownload,
  onDelete,
}: {
  documents: RecordDocument[];
  sortColumn: SortColumn;
  sortDirection: SortDirection;
  onToggleSort: (col: SortColumn) => void;
  onSelect: (doc: RecordDocument) => void;
  onDownload: (doc: RecordDocument) => void;
  onDelete: (doc: RecordDocument) => void;
}) {
  const renderSortHeader = (col: SortColumn, label: string) => {
    const active = sortColumn === col;
    return (
      <button
        type="button"
        onClick={() => onToggleSort(col)}
        aria-sort={
          active
            ? sortDirection === "asc"
              ? "ascending"
              : "descending"
            : undefined
        }
        className="inline-flex items-center gap-1 border-0 bg-transparent p-0 text-xs font-medium text-muted-foreground hover:text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"
      >
        <span>{label}</span>
        <ArrowUpDown
          className={`h-3.5 w-3.5 ${active ? "text-primary" : "text-subtle-foreground"}`}
          aria-hidden="true"
        />
      </button>
    );
  };

  return (
    <Card className="overflow-hidden">
      <div className="max-h-[640px] overflow-auto">
        <Table>
          <TableHeader className="sticky top-0 z-10 bg-surface-2">
            <TableRow className="hover:bg-transparent">
              <TableHead className="pl-5">{renderSortHeader("name", "Document")}</TableHead>
              <TableHead>{renderSortHeader("type", "Type")}</TableHead>
              <TableHead>{renderSortHeader("date", "Report date")}</TableHead>
              <TableHead>{renderSortHeader("status", "Status")}</TableHead>
              <TableHead>Verification</TableHead>
              <TableHead className="pr-5 text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {documents.map((doc) => {
              const displayDate = doc.report_date
                ? format(new Date(doc.report_date), "d MMM yyyy")
                : format(new Date(doc.created_at), "d MMM yyyy");

              return (
                <TableRow
                  key={doc.id}
                  onClick={() => onSelect(doc)}
                  className="cursor-pointer hover:bg-surface-2"
                >
                  <TableCell className="pl-5">
                    <div className="flex items-center gap-3">
                      <span
                        aria-hidden="true"
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[var(--radius-md)] bg-primary-soft text-primary"
                      >
                        <FileText className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <div className="max-w-[240px] truncate text-sm font-medium text-foreground">
                          {doc.original_filename}
                        </div>
                        {doc.file_size_bytes ? (
                          <div className="font-mono text-xs text-subtle-foreground tabular-nums">
                            {(doc.file_size_bytes / 1024 / 1024).toFixed(1)} MB
                          </div>
                        ) : null}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    {doc.document_type ? (
                      <Badge variant="neutral" className="capitalize">
                        {doc.document_type.replace(/_/g, " ")}
                      </Badge>
                    ) : (
                      <span className="text-subtle-foreground">—</span>
                    )}
                  </TableCell>
                  <TableCell className="font-mono text-xs text-muted-foreground tabular-nums">
                    {displayDate}
                  </TableCell>
                  <TableCell>
                    <RecordStatusBadge status={doc.processing_status} />
                  </TableCell>
                  <TableCell onClick={(e) => e.stopPropagation()}>
                    {doc.processing_status === "ready" ? (
                      <div className="text-xs tabular-nums">
                        <span className="font-semibold text-foreground">
                          {doc.verified_values_count}
                        </span>
                        <span className="text-muted-foreground">
                          /{doc.extracted_values_count} verified
                        </span>
                        {doc.verified_values_count < doc.extracted_values_count && (
                          <Link
                            href={`/records/${doc.id}/verify`}
                            className="ml-2 font-medium text-primary hover:underline no-underline"
                          >
                            Review
                          </Link>
                        )}
                      </div>
                    ) : (
                      <span className="text-subtle-foreground">—</span>
                    )}
                  </TableCell>
                  <TableCell
                    className="pr-5 text-right"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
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
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </Card>
  );
}
