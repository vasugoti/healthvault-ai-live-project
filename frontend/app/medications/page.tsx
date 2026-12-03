"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Camera, Pill, Plus } from "lucide-react";
import { toast } from "sonner";
import AddMedicationModal from "@/components/AddMedicationModal";
import AppLayout from "@/components/AppLayout";
import ScanMedicineModal from "@/components/ScanMedicineModal";
import { MedicationCard } from "@/components/medications/MedicationCard";
import {
  CONDITION_CATEGORIES,
  type MedicationItem,
} from "@/components/medications/types";
import {
  Alert,
  AlertDescription,
  AlertTitle,
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  EmptyState,
  PageHeader,
  Skeleton,
  Tabs,
  TabsList,
  TabsTrigger,
  Toaster,
} from "@/components/ui";
import { medicationsApi } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { cn } from "@/lib/utils";

type StatusTab = "active" | "past";

export default function MedicationsPage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  const [medications, setMedications] = useState<MedicationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusTab, setStatusTab] = useState<StatusTab>("active");
  const [activeCategory, setActiveCategory] = useState<string>("all");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isScanModalOpen, setIsScanModalOpen] = useState(false);
  const [editingMedication, setEditingMedication] =
    useState<MedicationItem | null>(null);

  const [statusConfirmMed, setStatusConfirmMed] =
    useState<MedicationItem | null>(null);
  const [deleteConfirmMed, setDeleteConfirmMed] =
    useState<MedicationItem | null>(null);
  const [actionBusy, setActionBusy] = useState(false);

  useEffect(() => {
    if (!isLoading && !user) router.replace("/auth/login");
  }, [user, isLoading, router]);

  const loadMedications = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await medicationsApi.list();
      setMedications(res.data || []);
    } catch {
      setError("We couldn't load your medications right now. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user) {
      loadMedications();
    }
  }, [user, loadMedications]);

  const handleConfirmToggleStatus = async () => {
    if (!statusConfirmMed) return;
    const newStatus =
      statusConfirmMed.status === "active" ? "discontinued" : "active";
    setActionBusy(true);
    try {
      await medicationsApi.update(statusConfirmMed.id, { status: newStatus });
      toast.success(
        newStatus === "discontinued"
          ? `${statusConfirmMed.name} moved to Past.`
          : `${statusConfirmMed.name} reactivated.`
      );
      setStatusConfirmMed(null);
      loadMedications();
    } catch {
      toast.error("Failed to update medication status.");
    } finally {
      setActionBusy(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteConfirmMed) return;
    setActionBusy(true);
    try {
      await medicationsApi.delete(deleteConfirmMed.id);
      toast.success(`${deleteConfirmMed.name} removed.`);
      setDeleteConfirmMed(null);
      loadMedications();
    } catch {
      toast.error("Failed to delete medication entry.");
    } finally {
      setActionBusy(false);
    }
  };

  const handleOpenEdit = (med: MedicationItem) => {
    setEditingMedication(med);
    setIsModalOpen(true);
  };

  const handleOpenNew = () => {
    setEditingMedication(null);
    setIsModalOpen(true);
  };

  const categoryFiltered = useMemo(() => {
    if (activeCategory === "all") return medications;
    return medications.filter((m) => m.category === activeCategory);
  }, [medications, activeCategory]);

  const activeMeds = useMemo(
    () => categoryFiltered.filter((m) => m.status === "active"),
    [categoryFiltered]
  );

  const pastMeds = useMemo(
    () => categoryFiltered.filter((m) => m.status !== "active"),
    [categoryFiltered]
  );

  const visibleMeds = statusTab === "active" ? activeMeds : pastMeds;

  if (isLoading || !user) return null;

  return (
    <AppLayout>
      <div className="mx-auto max-w-6xl space-y-6">
        <PageHeader
          title="Medications"
          description="Track active prescriptions, dosages, chemical formulas, and refill details."
          actions={
            <>
              <Button
                type="button"
                variant="secondary"
                onClick={() => setIsScanModalOpen(true)}
              >
                <Camera className="h-4 w-4" aria-hidden="true" />
                Scan medicine
              </Button>
              <Button
                type="button"
                variant="primary"
                onClick={handleOpenNew}
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Add medication
              </Button>
            </>
          }
        />

        {loading ? (
          <div
            className="space-y-5"
            aria-busy="true"
            aria-label="Loading medications"
          >
            <Skeleton className="h-10 w-56 rounded-[var(--radius-lg)]" />
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <div
                  key={i}
                  className="rounded-[var(--radius-lg)] border border-border bg-surface p-5 space-y-4"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <Skeleton className="h-9 w-9 rounded-[var(--radius-md)]" />
                      <div className="space-y-1.5">
                        <Skeleton className="h-4 w-32" />
                        <Skeleton className="h-3 w-20" />
                      </div>
                    </div>
                    <Skeleton className="h-5 w-16 rounded-[var(--radius-sm)]" />
                  </div>
                  <Skeleton className="h-6 w-40" />
                  <Skeleton className="h-4 w-28" />
                </div>
              ))}
            </div>
          </div>
        ) : error ? (
          <Alert variant="danger">
            <AlertCircle className="h-4 w-4" aria-hidden="true" />
            <AlertTitle>Unable to load medications</AlertTitle>
            <AlertDescription className="space-y-3">
              <p>{error}</p>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={loadMedications}
              >
                Try again
              </Button>
            </AlertDescription>
          </Alert>
        ) : medications.length === 0 ? (
          <EmptyState
            size="lg"
            icon={<Pill className="h-5 w-5" />}
            title="No medications logged"
            description="Scan your medicine box or strip image, or manually add your active prescriptions and supplements."
            action={
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setIsScanModalOpen(true)}
                >
                  <Camera className="h-4 w-4" aria-hidden="true" />
                  Scan medicine
                </Button>
                <Button
                  type="button"
                  variant="primary"
                  onClick={handleOpenNew}
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  Add medication
                </Button>
              </div>
            }
          />
        ) : (
          <div className="space-y-5">
            {/* Active / Past Tabs + Condition Filter Chips */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <Tabs
                defaultValue="active"
                value={statusTab}
                onValueChange={(v) => setStatusTab(v as StatusTab)}
                className="w-fit"
              >
                <TabsList>
                  <TabsTrigger value="active">
                    Active ({activeMeds.length})
                  </TabsTrigger>
                  <TabsTrigger value="past">
                    Past ({pastMeds.length})
                  </TabsTrigger>
                </TabsList>
              </Tabs>

              <div
                role="group"
                aria-label="Filter by condition"
                className="flex flex-wrap items-center gap-1.5"
              >
                {CONDITION_CATEGORIES.map((cat) => {
                  const active = activeCategory === cat.value;
                  return (
                    <button
                      key={cat.value}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setActiveCategory(cat.value)}
                      className={cn(
                        "rounded-full border px-3 py-1 text-xs font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        active
                          ? "border-primary/30 bg-primary-soft text-primary"
                          : "border-border bg-surface text-muted-foreground hover:bg-surface-2 hover:text-foreground"
                      )}
                    >
                      {cat.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {visibleMeds.length === 0 ? (
              <EmptyState
                size="md"
                icon={<Pill className="h-5 w-5" />}
                title={
                  statusTab === "active"
                    ? "No active medications"
                    : "No past medications"
                }
                description={
                  activeCategory !== "all"
                    ? "No medications match the selected condition filter in this tab."
                    : statusTab === "active"
                      ? "Add a medication or scan a medicine packet to start tracking."
                      : "Discontinued medications will appear here."
                }
                action={
                  activeCategory !== "all" ? (
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      onClick={() => setActiveCategory("all")}
                    >
                      Show all conditions
                    </Button>
                  ) : statusTab === "active" ? (
                    <Button
                      type="button"
                      variant="primary"
                      size="sm"
                      onClick={handleOpenNew}
                    >
                      <Plus className="h-4 w-4" aria-hidden="true" />
                      Add medication
                    </Button>
                  ) : undefined
                }
              />
            ) : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                {visibleMeds.map((med) => (
                  <MedicationCard
                    key={med.id}
                    medication={med}
                    onEdit={() => handleOpenEdit(med)}
                    onToggleStatus={() => setStatusConfirmMed(med)}
                    onDelete={() => setDeleteConfirmMed(med)}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        <AddMedicationModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSuccess={loadMedications}
          editMedication={editingMedication}
          onOpenScan={() => setIsScanModalOpen(true)}
        />

        <ScanMedicineModal
          isOpen={isScanModalOpen}
          onClose={() => setIsScanModalOpen(false)}
          onSuccess={loadMedications}
        />

        {/* Status change confirmation Dialog */}
        <Dialog
          open={Boolean(statusConfirmMed)}
          onOpenChange={(open) => {
            if (!open && !actionBusy) setStatusConfirmMed(null);
          }}
        >
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>
                {statusConfirmMed?.status === "active"
                  ? "Mark medication as past?"
                  : "Reactivate medication?"}
              </DialogTitle>
              <DialogDescription>
                {statusConfirmMed &&
                  (statusConfirmMed.status === "active"
                    ? `${statusConfirmMed.name} will be moved to the Past tab.`
                    : `${statusConfirmMed.name} will be moved back to Active medications.`)}
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button
                type="button"
                variant="secondary"
                onClick={() => setStatusConfirmMed(null)}
                disabled={actionBusy}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="primary"
                onClick={handleConfirmToggleStatus}
                isLoading={actionBusy}
              >
                Confirm
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Delete confirmation Dialog */}
        <Dialog
          open={Boolean(deleteConfirmMed)}
          onOpenChange={(open) => {
            if (!open && !actionBusy) setDeleteConfirmMed(null);
          }}
        >
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Delete medication?</DialogTitle>
              <DialogDescription>
                {deleteConfirmMed &&
                  `This will permanently remove ${deleteConfirmMed.name} from your medication list.`}
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button
                type="button"
                variant="secondary"
                onClick={() => setDeleteConfirmMed(null)}
                disabled={actionBusy}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="destructive"
                onClick={handleConfirmDelete}
                isLoading={actionBusy}
              >
                {actionBusy ? "Deleting..." : "Delete"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Toaster position="bottom-right" />
      </div>
    </AppLayout>
  );
}
