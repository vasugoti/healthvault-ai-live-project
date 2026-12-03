"use client";

import { useEffect, useState } from "react";
import {
  AlertCircle,
  Camera,
  Edit2,
  Pill,
  Sparkles,
} from "lucide-react";
import {
  Alert,
  AlertDescription,
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Input,
  Label,
  Select,
  Separator,
} from "@/components/ui";
import { medicationsApi } from "@/lib/api";
import { cn } from "@/lib/utils";
import type { MedicationItem } from "./medications/types";

interface AddMedicationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  editMedication?: MedicationItem | null;
  onOpenScan?: () => void;
}

const COMMON_MEDICATIONS = [
  {
    name: "Metformin",
    category: "diabetes",
    dosage: "500 mg",
    frequency: "Twice Daily (After Meals)",
    generic_name: "Metformin Hydrochloride",
  },
  {
    name: "Glimepiride",
    category: "diabetes",
    dosage: "1 mg",
    frequency: "Once Daily (Before Breakfast)",
    generic_name: "Glimepiride",
  },
  {
    name: "Januvia (Sitagliptin)",
    category: "diabetes",
    dosage: "100 mg",
    frequency: "Once Daily",
    generic_name: "Sitagliptin Phosphate",
  },
  {
    name: "Atorvastatin",
    category: "lipid",
    dosage: "10 mg",
    frequency: "Once Daily (At Bedtime)",
    generic_name: "Atorvastatin Calcium",
  },
  {
    name: "Rosuvastatin",
    category: "lipid",
    dosage: "10 mg",
    frequency: "Once Daily",
    generic_name: "Rosuvastatin Calcium",
  },
  {
    name: "Amlodipine",
    category: "vital",
    dosage: "5 mg",
    frequency: "Once Daily (Morning)",
    generic_name: "Amlodipine Besylate",
  },
  {
    name: "Telmisartan",
    category: "vital",
    dosage: "40 mg",
    frequency: "Once Daily",
    generic_name: "Telmisartan",
  },
  {
    name: "Levothyroxine",
    category: "thyroid",
    dosage: "50 mcg",
    frequency: "Once Daily (Empty Stomach)",
    generic_name: "Levothyroxine Sodium",
  },
  {
    name: "Vitamin D3",
    category: "vitamin",
    dosage: "60,000 IU",
    frequency: "Once Weekly",
    generic_name: "Cholecalciferol",
  },
  {
    name: "Vitamin B12",
    category: "vitamin",
    dosage: "1,500 mcg",
    frequency: "Once Daily",
    generic_name: "Methylcobalamin",
  },
];

interface FieldErrors {
  name?: string;
  dosage?: string;
  startedDate?: string;
}

export default function AddMedicationModal({
  isOpen,
  onClose,
  onSuccess,
  editMedication,
  onOpenScan,
}: AddMedicationModalProps) {
  const [name, setName] = useState("");
  const [genericName, setGenericName] = useState("");
  const [manufacturer, setManufacturer] = useState("");
  const [packagingInfo, setPackagingInfo] = useState("");
  const [category, setCategory] = useState("diabetes");
  const [dosage, setDosage] = useState("");
  const [frequency, setFrequency] = useState("Once Daily");
  const [status, setStatus] = useState("active");
  const [startedDate, setStartedDate] = useState("");
  const [doctor, setDoctor] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  useEffect(() => {
    if (editMedication) {
      setName(editMedication.name);
      setGenericName(editMedication.generic_name || "");
      setManufacturer(editMedication.manufacturer || "");
      setPackagingInfo(editMedication.packaging_info || "");
      setCategory(editMedication.category || "other");
      setDosage(editMedication.dosage);
      setFrequency(editMedication.frequency || "Once Daily");
      setStatus(editMedication.status || "active");
      if (editMedication.started_at) {
        setStartedDate(editMedication.started_at.slice(0, 10));
      } else {
        setStartedDate(new Date().toISOString().slice(0, 10));
      }
      setDoctor(editMedication.prescribing_doctor || "");
      setNotes(editMedication.notes || "");
    } else {
      setName("");
      setGenericName("");
      setManufacturer("");
      setPackagingInfo("");
      setCategory("diabetes");
      setDosage("");
      setFrequency("Once Daily");
      setStatus("active");
      setStartedDate(new Date().toISOString().slice(0, 10));
      setDoctor("");
      setNotes("");
    }
    setError("");
    setFieldErrors({});
  }, [editMedication, isOpen]);

  const handleSelectPreset = (item: (typeof COMMON_MEDICATIONS)[0]) => {
    setName(item.name);
    setGenericName(item.generic_name || "");
    setCategory(item.category);
    setDosage(item.dosage);
    setFrequency(item.frequency);
    setFieldErrors((prev) => ({ ...prev, name: undefined, dosage: undefined }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const nextFieldErrors: FieldErrors = {};
    if (!name.trim()) {
      nextFieldErrors.name = "Please enter medicine name.";
    }
    if (!dosage.trim()) {
      nextFieldErrors.dosage = "Please enter dosage (e.g. 500 mg).";
    }
    if (startedDate) {
      const selected = new Date(startedDate);
      const now = new Date();
      if (selected > now && selected.toDateString() !== now.toDateString()) {
        nextFieldErrors.startedDate =
          "Medication start date cannot be in the future.";
      }
    }

    if (
      nextFieldErrors.name ||
      nextFieldErrors.dosage ||
      nextFieldErrors.startedDate
    ) {
      setFieldErrors(nextFieldErrors);
      setError(
        nextFieldErrors.name ||
          nextFieldErrors.dosage ||
          nextFieldErrors.startedDate ||
          ""
      );
      return;
    }

    setFieldErrors({});
    setLoading(true);
    setError("");

    try {
      if (editMedication) {
        await medicationsApi.update(editMedication.id, {
          name: name.trim(),
          generic_name: genericName.trim() || undefined,
          manufacturer: manufacturer.trim() || undefined,
          packaging_info: packagingInfo.trim() || undefined,
          category,
          dosage: dosage.trim(),
          frequency: frequency.trim(),
          status,
          started_at: startedDate
            ? new Date(startedDate).toISOString()
            : undefined,
          prescribing_doctor: doctor.trim() || undefined,
          notes: notes.trim() || undefined,
        });
      } else {
        await medicationsApi.create({
          name: name.trim(),
          generic_name: genericName.trim() || undefined,
          manufacturer: manufacturer.trim() || undefined,
          packaging_info: packagingInfo.trim() || undefined,
          category,
          dosage: dosage.trim(),
          frequency: frequency.trim(),
          status,
          started_at: startedDate
            ? new Date(startedDate).toISOString()
            : new Date().toISOString(),
          prescribing_doctor: doctor.trim() || undefined,
          notes: notes.trim() || undefined,
        });
      }
      onSuccess();
      onClose();
    } catch (err: unknown) {
      const detail = (
        err as { response?: { data?: { detail?: string } } }
      )?.response?.data?.detail;
      setError(detail || "Failed to save medication entry.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open && !loading) onClose();
      }}
    >
      <DialogContent className="flex max-h-[90vh] flex-col gap-0 overflow-hidden p-0 sm:max-w-[560px]">
        <DialogHeader className="shrink-0 border-b border-border bg-surface-2/60 px-6 py-4">
          <div className="flex items-center gap-3 pr-8">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-md)] bg-primary-soft text-primary">
              {editMedication ? (
                <Edit2 className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Pill className="h-4 w-4" aria-hidden="true" />
              )}
            </div>
            <div className="min-w-0">
              <DialogTitle className="text-base">
                {editMedication ? "Edit Medication" : "Add Medication"}
              </DialogTitle>
              <DialogDescription className="mt-0.5 text-xs">
                {editMedication
                  ? "Update medicine details or schedule"
                  : "Log a prescription or supplement by condition"}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="flex min-h-0 flex-1 flex-col"
        >
          <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
            {error && (
              <Alert variant="danger">
                <AlertCircle className="h-4 w-4" aria-hidden="true" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {/* AI Scan Banner */}
            {!editMedication && onOpenScan && (
              <div className="flex flex-col gap-3 rounded-[var(--radius-lg)] border border-primary/20 bg-primary-soft p-3.5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-2.5">
                  <Camera
                    className="mt-0.5 h-4 w-4 shrink-0 text-primary"
                    aria-hidden="true"
                  />
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
                      <span>Have a medicine box or strip?</span>
                      <Sparkles
                        className="h-3.5 w-3.5 text-primary"
                        aria-hidden="true"
                      />
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Scan an image to auto-extract brand, formula, manufacturer
                      &amp; schedule.
                    </p>
                  </div>
                </div>
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  className="shrink-0"
                  onClick={() => {
                    onClose();
                    onOpenScan();
                  }}
                >
                  Scan Image
                </Button>
              </div>
            )}

            {/* Section 1: Medicine */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Medicine
                </h4>
              </div>

              {!editMedication && (
                <div className="space-y-2">
                  <Label className="text-xs text-muted-foreground">
                    Quick Presets
                  </Label>
                  <div className="flex max-h-24 flex-wrap gap-1.5 overflow-y-auto">
                    {COMMON_MEDICATIONS.map((item) => {
                      const active = name === item.name;
                      return (
                        <button
                          key={item.name}
                          type="button"
                          onClick={() => handleSelectPreset(item)}
                          className={cn(
                            "rounded-full border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                            active
                              ? "border-primary/40 bg-primary-soft text-primary"
                              : "border-border bg-surface text-muted-foreground hover:bg-surface-2 hover:text-foreground"
                          )}
                        >
                          + {item.name} ({item.dosage})
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="med-name">Medicine Name *</Label>
                  <Input
                    id="med-name"
                    type="text"
                    placeholder="e.g. Metformin, Atorvastatin, Augmentin"
                    value={name}
                    isError={Boolean(fieldErrors.name)}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (fieldErrors.name) {
                        setFieldErrors((p) => ({ ...p, name: undefined }));
                      }
                    }}
                    required
                    autoFocus
                  />
                  {fieldErrors.name && (
                    <p className="text-xs text-danger">{fieldErrors.name}</p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="med-category">Condition Category</Label>
                  <Select
                    id="med-category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                  >
                    <option value="diabetes">Diabetes</option>
                    <option value="lipid">Cholesterol</option>
                    <option value="vital">Blood Pressure</option>
                    <option value="thyroid">Thyroid</option>
                    <option value="vitamin">Vitamin</option>
                    <option value="kidney">Kidney</option>
                    <option value="other">Other</option>
                  </Select>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label
                  htmlFor="med-generic"
                  className="text-xs text-muted-foreground"
                >
                  Active Chemical Formula / Generic Name (Optional)
                </Label>
                <Input
                  id="med-generic"
                  type="text"
                  placeholder="e.g. Amoxicillin 500mg + Potassium Clavulanate 125mg"
                  value={genericName}
                  onChange={(e) => setGenericName(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label
                    htmlFor="med-manufacturer"
                    className="text-xs text-muted-foreground"
                  >
                    Manufacturer / Brand
                  </Label>
                  <Input
                    id="med-manufacturer"
                    type="text"
                    placeholder="e.g. GlaxoSmithKline, Sun Pharma"
                    value={manufacturer}
                    onChange={(e) => setManufacturer(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label
                    htmlFor="med-packaging"
                    className="text-xs text-muted-foreground"
                  >
                    Packaging / Pack Size
                  </Label>
                  <Input
                    id="med-packaging"
                    type="text"
                    placeholder="e.g. Strip of 10 Tablets, 100ml Bottle"
                    value={packagingInfo}
                    onChange={(e) => setPackagingInfo(e.target.value)}
                  />
                </div>
              </div>
            </div>

            <Separator />

            {/* Section 2: Dosage & schedule */}
            <div className="space-y-4">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Dosage &amp; schedule
              </h4>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="med-dosage">Dosage *</Label>
                  <Input
                    id="med-dosage"
                    type="text"
                    placeholder="e.g. 500 mg, 10 mg"
                    value={dosage}
                    isError={Boolean(fieldErrors.dosage)}
                    onChange={(e) => {
                      setDosage(e.target.value);
                      if (fieldErrors.dosage) {
                        setFieldErrors((p) => ({ ...p, dosage: undefined }));
                      }
                    }}
                    required
                  />
                  {fieldErrors.dosage && (
                    <p className="text-xs text-danger">{fieldErrors.dosage}</p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="med-frequency">Frequency / Schedule</Label>
                  <Select
                    id="med-frequency"
                    value={frequency}
                    onChange={(e) => setFrequency(e.target.value)}
                  >
                    <option value="Once Daily">Once Daily (Morning)</option>
                    <option value="Once Daily (Night)">
                      Once Daily (At Bedtime)
                    </option>
                    <option value="Twice Daily (After Meals)">
                      Twice Daily (After Meals)
                    </option>
                    <option value="Three Times Daily">Three Times Daily</option>
                    <option value="Once Weekly">Once Weekly</option>
                    <option value="As Needed (PRN)">As Needed</option>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="med-status">Status</Label>
                  <Select
                    id="med-status"
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                  >
                    <option value="active">Active (Taking Currently)</option>
                    <option value="discontinued">Discontinued (Stopped)</option>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="med-started-date">Start Date</Label>
                  <Input
                    id="med-started-date"
                    type="date"
                    value={startedDate}
                    isError={Boolean(fieldErrors.startedDate)}
                    onChange={(e) => {
                      setStartedDate(e.target.value);
                      if (fieldErrors.startedDate) {
                        setFieldErrors((p) => ({
                          ...p,
                          startedDate: undefined,
                        }));
                      }
                    }}
                    className="font-mono"
                  />
                  {fieldErrors.startedDate && (
                    <p className="text-xs text-danger">
                      {fieldErrors.startedDate}
                    </p>
                  )}
                </div>
              </div>
            </div>

            <Separator />

            {/* Section 3: Notes */}
            <div className="space-y-4">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Notes
              </h4>

              <div className="space-y-1.5">
                <Label htmlFor="med-doctor">
                  Prescribing Doctor (Optional)
                </Label>
                <Input
                  id="med-doctor"
                  type="text"
                  placeholder="e.g. Dr. A. Sharma (Endocrinologist)"
                  value={doctor}
                  onChange={(e) => setDoctor(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="med-notes">
                  Notes / Instructions (Optional)
                </Label>
                <Input
                  id="med-notes"
                  type="text"
                  placeholder="e.g. Take with food / Do not crush"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Sticky Footer */}
          <DialogFooter className="shrink-0 border-t border-border bg-surface px-6 py-4">
            <Button
              type="button"
              variant="secondary"
              onClick={onClose}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={loading}>
              {loading
                ? "Saving..."
                : editMedication
                  ? "Save Changes"
                  : "Add Medication"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
