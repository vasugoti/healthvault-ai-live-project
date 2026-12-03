"use client";

import React from "react";
import Link from "next/link";
import { AlertTriangle, CheckCircle2, CloudUpload, FileText } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Alert,
  AlertDescription,
  Badge,
  buttonVariants,
  Card,
  CardContent,
  Progress,
} from "@/components/ui";

export const PIPELINE_STAGES = [
  { key: "uploading", label: "Uploading" },
  { key: "reading", label: "Reading" },
  { key: "ocr", label: "OCR" },
  { key: "classifying", label: "Classifying" },
  { key: "extracting", label: "Extracting" },
  { key: "normalizing", label: "Normalizing" },
  { key: "validating", label: "Validating" },
  { key: "ready", label: "Ready" },
] as const;

export interface UploadState {
  file: File;
  documentId: string | null;
  currentStage: string;
  completedStages: string[];
  error: string | null;
  done: boolean;
}

export function UploadDropzone({
  dragOver,
  onDragOver,
  onDragLeave,
  onDrop,
  onSelectFiles,
  fileInputRef,
  uploads,
}: {
  dragOver: boolean;
  onDragOver: (e: React.DragEvent<HTMLDivElement>) => void;
  onDragLeave: () => void;
  onDrop: (e: React.DragEvent<HTMLDivElement>) => void;
  onSelectFiles: (files: File[]) => void;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  uploads: UploadState[];
}) {
  return (
    <div className="space-y-4">
      <div
        role="button"
        tabIndex={0}
        aria-label="Upload medical report. Drop files here or press Enter to browse."
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onDrop={onDrop}
        onClick={() => fileInputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            fileInputRef.current?.click();
          }
        }}
        className={cn(
          "flex flex-col items-center justify-center gap-3 rounded-[var(--radius-lg)] border-2 border-dashed px-6 py-9 text-center transition-colors duration-150 cursor-pointer",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
          dragOver
            ? "border-primary bg-primary-soft"
            : "border-border-strong bg-surface hover:border-primary/60 hover:bg-surface-2/60"
        )}
      >
        <div
          className={cn(
            "flex h-12 w-12 items-center justify-center rounded-[var(--radius-lg)] transition-colors",
            dragOver
              ? "bg-primary text-primary-foreground"
              : "bg-surface-2 text-muted-foreground"
          )}
        >
          <CloudUpload className="h-6 w-6" aria-hidden="true" />
        </div>
        <div className="space-y-1">
          <p className="m-0 text-sm font-semibold text-foreground">
            Drop your report here, or click to browse
          </p>
          <p className="m-0 text-xs text-subtle-foreground">
            PDF, JPEG, PNG, or WebP · Maximum 50 MB per file
          </p>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          multiple
          accept=".pdf,.jpg,.jpeg,.png,.webp"
          onChange={(e) => {
            if (e.target.files) {
              onSelectFiles(Array.from(e.target.files));
              e.target.value = "";
            }
          }}
        />
      </div>

      {uploads.length > 0 && (
        <div className="space-y-3">
          {uploads.map((u, idx) => {
            const stageIdx = PIPELINE_STAGES.findIndex(
              (s) => s.key === u.currentStage
            );
            const pct = u.done
              ? 100
              : stageIdx >= 0
                ? Math.round(((stageIdx + 1) / PIPELINE_STAGES.length) * 100)
                : 10;
            const currentLabel =
              PIPELINE_STAGES.find((s) => s.key === u.currentStage)?.label ||
              u.currentStage;

            return (
              <Card key={`${u.file.name}-${idx}`}>
                <CardContent className="space-y-3 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2">
                      <FileText
                        className="h-4 w-4 shrink-0 text-primary"
                        aria-hidden="true"
                      />
                      <span className="truncate text-sm font-medium text-foreground">
                        {u.file.name}
                      </span>
                    </div>
                    {u.done ? (
                      <Badge
                        variant="success"
                        icon={<CheckCircle2 className="h-3 w-3" />}
                      >
                        Ready
                      </Badge>
                    ) : u.error ? (
                      <Badge
                        variant="danger"
                        icon={<AlertTriangle className="h-3 w-3" />}
                      >
                        Failed
                      </Badge>
                    ) : (
                      <Badge variant="info">{currentLabel}</Badge>
                    )}
                  </div>

                  {u.error ? (
                    <Alert variant="destructive">
                      <AlertTriangle className="h-4 w-4" aria-hidden="true" />
                      <AlertDescription>{u.error}</AlertDescription>
                    </Alert>
                  ) : (
                    <div className="space-y-1.5">
                      <Progress value={pct} aria-label={`${u.file.name} upload progress`} />
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-subtle-foreground tabular-nums">
                        <span>Stage: {currentLabel}</span>
                        <span>{pct}%</span>
                      </div>
                    </div>
                  )}

                  {u.done && u.documentId && (
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <Link
                        href={`/records/${u.documentId}/verify`}
                        className={cn(
                          buttonVariants({ variant: "primary", size: "sm" }),
                          "no-underline"
                        )}
                      >
                        Review extracted values
                      </Link>
                      <Link
                        href={`/records/${u.documentId}`}
                        className={cn(
                          buttonVariants({ variant: "secondary", size: "sm" }),
                          "no-underline"
                        )}
                      >
                        View report
                      </Link>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
