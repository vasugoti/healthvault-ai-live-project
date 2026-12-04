"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  FileText,
  LayoutGrid,
  List,
  Upload,
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { documentsApi } from "@/lib/api";
import AppLayout from "@/components/AppLayout";
import {
  PIPELINE_STAGES,
  UploadDropzone,
  type UploadState,
} from "@/components/records/UploadDropzone";
import {
  RecordsGrid,
  type RecordDocument,
} from "@/components/records/RecordsGrid";
import {
  RecordsTable,
  type SortColumn,
  type SortDirection,
} from "@/components/records/RecordsTable";
import { RecordDetailSheet } from "@/components/records/RecordDetailSheet";
import {
  Alert,
  AlertDescription,
  BlurFade,
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  EmptyState,
  PageHeader,
  SearchInput,
  Select,
  Skeleton,
  toast,
  Toaster,
} from "@/components/ui";

const VIEW_STORAGE_KEY = "hv_records_view";

export default function RecordsPage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  const [uploads, setUploads] = useState<UploadState[]>([]);
  const [documents, setDocuments] = useState<RecordDocument[]>([]);
  const [total, setTotal] = useState(0);
  const [docsLoading, setDocsLoading] = useState(true);
  const [docsError, setDocsError] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);

  const [searchTerm, setSearchTerm] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [sortColumn, setSortColumn] = useState<SortColumn>("date");
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");
  const [viewMode, setViewMode] = useState<"table" | "grid">("table");

  const [selectedDoc, setSelectedDoc] = useState<RecordDocument | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<RecordDocument | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

  useEffect(() => {
    if (!isLoading && !user) router.replace("/auth/login");
  }, [user, isLoading, router]);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(VIEW_STORAGE_KEY);
      if (saved === "grid" || saved === "table") setViewMode(saved);
    } catch {
      // Ignore storage errors
    }
  }, []);

  // Global top-bar search → /records?q=… (read without useSearchParams to avoid a Suspense boundary)
  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("q");
    if (q) setSearchTerm(q);
    const onSearch = (e: Event) =>
      setSearchTerm((e as CustomEvent<string>).detail || "");
    window.addEventListener("hv-search", onSearch);
    return () => window.removeEventListener("hv-search", onSearch);
  }, []);

  const loadDocuments = useCallback(async () => {
    setDocsLoading(true);
    setDocsError(null);
    try {
      const res = await documentsApi.list();
      setDocuments(res.data.items || []);
      setTotal(res.data.total ?? (res.data.items?.length || 0));
    } catch {
      setDocsError("Unable to load your health records.");
    } finally {
      setDocsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user) loadDocuments();
  }, [user, loadDocuments]);

  const setPersistedView = (mode: "table" | "grid") => {
    setViewMode(mode);
    try {
      window.localStorage.setItem(VIEW_STORAGE_KEY, mode);
    } catch {
      // Ignore storage errors
    }
  };

  const pollStatus = async (file: File, docId: string) => {
    for (let i = 0; i < 60; i++) {
      await new Promise((r) => setTimeout(r, 3000));
      try {
        const res = await documentsApi.get(docId);
        const status = res.data.processing_status;
        setUploads((prev) =>
          prev.map((u) =>
            u.file === file
              ? { ...u, currentStage: status, done: status === "ready" }
              : u
          )
        );
        if (status === "ready" || status === "failed") {
          if (status === "ready") {
            toast.success(`${file.name} is ready for review.`);
          }
          loadDocuments();
          break;
        }
      } catch {
        break;
      }
    }
  };

  const uploadFile = async (file: File) => {
    const uploadState: UploadState = {
      file,
      documentId: null,
      currentStage: "uploading",
      completedStages: [],
      error: null,
      done: false,
    };
    setUploads((prev) => [uploadState, ...prev]);

    try {
      const res = await documentsApi.upload(file);
      const docId = res.data.document_id;

      setUploads((prev) =>
        prev.map((u) =>
          u.file === file ? { ...u, documentId: docId, currentStage: "reading" } : u
        )
      );

      const eventSource = new EventSource(
        `${API_BASE}/api/v1/processing/${docId}/stream`
      );

      eventSource.onmessage = (event) => {
        const data = JSON.parse(event.data);
        const stage = data.stage;

        setUploads((prev) =>
          prev.map((u) => {
            if (u.file !== file) return u;
            const stageIndex = PIPELINE_STAGES.findIndex((s) => s.key === stage);
            const completed = PIPELINE_STAGES.slice(0, stageIndex).map(
              (s) => s.key
            );
            return {
              ...u,
              currentStage: stage,
              completedStages: completed,
              done: stage === "ready",
              error:
                stage === "failed"
                  ? data.message || "Processing failed"
                  : null,
            };
          })
        );

        if (stage === "ready" || stage === "failed") {
          eventSource.close();
          if (stage === "ready") {
            toast.success(`${file.name} uploaded and processed.`);
          } else {
            toast.error(`${file.name} processing failed.`);
          }
          loadDocuments();
        }
      };

      eventSource.onerror = () => {
        eventSource.close();
        pollStatus(file, docId);
      };
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Upload failed";
      setUploads((prev) =>
        prev.map((u) =>
          u.file === file ? { ...u, error: message, currentStage: "failed" } : u
        )
      );
      toast.error(message);
    }
  };

  const handleFiles = (files: File[]) => {
    const allowed = [
      "application/pdf",
      "image/jpeg",
      "image/jpg",
      "image/png",
      "image/webp",
    ];
    for (const file of files) {
      if (!allowed.includes(file.type)) {
        toast.error(
          `Unsupported file type: ${file.name}. Use PDF, JPG, PNG, or WebP.`
        );
        continue;
      }
      if (file.size > 50 * 1024 * 1024) {
        toast.error(`File too large: ${file.name}. Maximum size is 50 MB.`);
        continue;
      }
      uploadFile(file);
    }
  };

  const handleSelectDoc = (doc: RecordDocument) => {
    if (typeof window !== "undefined" && window.innerWidth < 768) {
      router.push(`/records/${doc.id}`);
      return;
    }
    setSelectedDoc(doc);
    setSheetOpen(true);
  };

  const handleDownloadDoc = async (doc: RecordDocument) => {
    try {
      const res = await documentsApi.getUrl(doc.id);
      const url = res.data?.url;
      if (url) {
        window.open(url, "_blank", "noopener,noreferrer");
      } else {
        toast.error("Download link is unavailable.");
      }
    } catch {
      toast.error("Unable to fetch download link.");
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await documentsApi.delete(deleteTarget.id);
      setDocuments((prev) => prev.filter((d) => d.id !== deleteTarget.id));
      setTotal((prev) => Math.max(0, prev - 1));
      if (selectedDoc?.id === deleteTarget.id) {
        setSheetOpen(false);
        setSelectedDoc(null);
      }
      toast.success(`Deleted ${deleteTarget.original_filename}.`);
      setDeleteTarget(null);
    } catch {
      toast.error("Failed to delete document.");
    } finally {
      setDeleting(false);
    }
  };

  const handleToggleSort = (col: SortColumn) => {
    if (sortColumn === col) {
      setSortDirection((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortColumn(col);
      setSortDirection(col === "date" ? "desc" : "asc");
    }
  };

  const availableTypes = useMemo(() => {
    const types = new Set<string>();
    for (const d of documents) {
      if (d.document_type) types.add(d.document_type);
    }
    return Array.from(types).sort();
  }, [documents]);

  const filteredAndSorted = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    const filtered = documents.filter((d) => {
      if (typeFilter !== "all" && d.document_type !== typeFilter) return false;
      if (!q) return true;
      const inName = d.original_filename.toLowerCase().includes(q);
      const inType = (d.document_type || "").toLowerCase().includes(q);
      return inName || inType;
    });

    return [...filtered].sort((a, b) => {
      const dir = sortDirection === "asc" ? 1 : -1;
      if (sortColumn === "name") {
        return a.original_filename.localeCompare(b.original_filename) * dir;
      }
      if (sortColumn === "type") {
        return (a.document_type || "").localeCompare(b.document_type || "") * dir;
      }
      if (sortColumn === "status") {
        return a.processing_status.localeCompare(b.processing_status) * dir;
      }
      const dateA = new Date(a.report_date || a.created_at).getTime();
      const dateB = new Date(b.report_date || b.created_at).getTime();
      return (dateA - dateB) * dir;
    });
  }, [documents, searchTerm, typeFilter, sortColumn, sortDirection]);

  if (isLoading || !user) return null;

  const sortSelectValue = `${sortColumn}:${sortDirection}`;

  return (
    <AppLayout>
      <Toaster position="bottom-right" />

      <div className="space-y-5">
        <BlurFade duration={0.2} delay={0} yOffset={6} blur="4px" inView={false}>
          <PageHeader
            title="Health records"
            description={`${total} report${total === 1 ? "" : "s"} uploaded`}
            actions={
              <Button
                type="button"
                variant="primary"
                size="md"
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload className="h-4 w-4" aria-hidden="true" />
                <span>Upload record</span>
              </Button>
            }
          />
        </BlurFade>

        <BlurFade duration={0.2} delay={0.04} yOffset={6} blur="4px" inView={false}>
          <div id="upload-report">
          <UploadDropzone
            dragOver={dragOver}
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragOver(false);
              handleFiles(Array.from(e.dataTransfer.files));
            }}
            onSelectFiles={handleFiles}
            fileInputRef={fileInputRef}
            uploads={uploads}
          />
          </div>
        </BlurFade>

        {/* Toolbar */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
            <div className="w-full sm:max-w-xs">
              <SearchInput
                placeholder="Search records..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onClear={() => setSearchTerm("")}
                aria-label="Search records"
              />
            </div>

            <div className="w-full sm:w-44">
              <Select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                aria-label="Filter by document type"
              >
                <option value="all">All types</option>
                {availableTypes.map((t) => (
                  <option key={t} value={t}>
                    {t.replace(/_/g, " ")}
                  </option>
                ))}
              </Select>
            </div>

            <div className="w-full sm:w-44">
              <Select
                value={sortSelectValue}
                onChange={(e) => {
                  const [col, dir] = e.target.value.split(":") as [
                    SortColumn,
                    SortDirection,
                  ];
                  setSortColumn(col);
                  setSortDirection(dir);
                }}
                aria-label="Sort records"
              >
                <option value="date:desc">Newest first</option>
                <option value="date:asc">Oldest first</option>
                <option value="name:asc">Name (A–Z)</option>
                <option value="status:asc">Status</option>
              </Select>
            </div>
          </div>

          <div
            role="group"
            aria-label="View mode"
            className="inline-flex shrink-0 items-center gap-1 self-start rounded-[var(--radius-md)] border border-border bg-surface-2 p-1 sm:self-auto"
          >
            <Button
              type="button"
              variant={viewMode === "table" ? "secondary" : "ghost"}
              size="sm"
              aria-pressed={viewMode === "table"}
              onClick={() => setPersistedView("table")}
              className="gap-1.5"
            >
              <List className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Table</span>
            </Button>
            <Button
              type="button"
              variant={viewMode === "grid" ? "secondary" : "ghost"}
              size="sm"
              aria-pressed={viewMode === "grid"}
              onClick={() => setPersistedView("grid")}
              className="gap-1.5"
            >
              <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Grid</span>
            </Button>
          </div>
        </div>

        {/* List / Grid / States */}
        {docsError ? (
          <Alert variant="destructive">
            <AlertTriangle className="h-4 w-4" aria-hidden="true" />
            <AlertDescription className="flex w-full items-center justify-between gap-3">
              <span>{docsError}</span>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={loadDocuments}
              >
                Retry
              </Button>
            </AlertDescription>
          </Alert>
        ) : docsLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-14 w-full" />
            <Skeleton className="h-14 w-full" />
            <Skeleton className="h-14 w-full" />
          </div>
        ) : documents.length === 0 ? (
          <EmptyState
            size="lg"
            icon={<FileText className="h-6 w-6" />}
            title="No records yet"
            description="No records yet. Upload a lab report, prescription or scan to get started."
            action={
              <Button
                type="button"
                variant="primary"
                size="md"
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload className="h-4 w-4" aria-hidden="true" />
                <span>Upload record</span>
              </Button>
            }
          />
        ) : filteredAndSorted.length === 0 ? (
          <EmptyState
            size="md"
            icon={<FileText className="h-5 w-5" />}
            title="No matching records"
            description="Try adjusting your search query or document type filter."
            action={
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => {
                  setSearchTerm("");
                  setTypeFilter("all");
                }}
              >
                Clear filters
              </Button>
            }
          />
        ) : viewMode === "grid" ? (
          <RecordsGrid
            documents={filteredAndSorted}
            onSelect={handleSelectDoc}
            onDownload={handleDownloadDoc}
            onDelete={setDeleteTarget}
          />
        ) : (
          <RecordsTable
            documents={filteredAndSorted}
            sortColumn={sortColumn}
            sortDirection={sortDirection}
            onToggleSort={handleToggleSort}
            onSelect={handleSelectDoc}
            onDownload={handleDownloadDoc}
            onDelete={setDeleteTarget}
          />
        )}
      </div>

      {/* Desktop Detail Sheet */}
      <RecordDetailSheet
        document={selectedDoc}
        open={sheetOpen}
        onOpenChange={setSheetOpen}
        onDelete={(doc) => setDeleteTarget(doc)}
      />

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open && !deleting) setDeleteTarget(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete report?</DialogTitle>
            <DialogDescription>
              This will permanently delete{" "}
              <span className="font-medium text-foreground">
                {deleteTarget?.original_filename}
              </span>{" "}
              and all extracted metrics. This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="secondary"
              disabled={deleting}
              onClick={() => setDeleteTarget(null)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              isLoading={deleting}
              onClick={handleDeleteConfirm}
            >
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
}
