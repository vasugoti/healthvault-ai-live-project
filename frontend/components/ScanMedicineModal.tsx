"use client";

import React, { useRef, useState } from "react";
import {
  AlertCircle,
  Building2,
  Camera,
  CheckCircle2,
  FlaskConical,
  Info,
  PackageCheck,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  UploadCloud,
} from "lucide-react";
import {
  Alert,
  AlertDescription,
  AlertTitle,
  Badge,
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
  Spinner,
} from "@/components/ui";
import { medicationsApi } from "@/lib/api";
import { cn } from "@/lib/utils";

interface ScanMedicineModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

interface ClassifiedData {
  name: string;
  generic_name?: string | null;
  manufacturer?: string | null;
  category: string;
  dosage: string;
  frequency: string;
  prescribing_doctor?: string | null;
  packaging_info?: string | null;
  notes?: string | null;
  confidence_score?: number;
}

export default function ScanMedicineModal({
  isOpen,
  onClose,
  onSuccess,
}: ScanMedicineModalProps) {
  const [, setSelectedFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [step, setStep] = useState<"upload" | "review">("upload");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState("");
  const [genericName, setGenericName] = useState("");
  const [manufacturer, setManufacturer] = useState("");
  const [category, setCategory] = useState("other");
  const [dosage, setDosage] = useState("");
  const [frequency, setFrequency] = useState("Once Daily");
  const [doctor, setDoctor] = useState("");
  const [packagingInfo, setPackagingInfo] = useState("");
  const [notes, setNotes] = useState("");
  const [confidenceScore, setConfidenceScore] = useState(0.9);

  const handleReset = () => {
    setSelectedFile(null);
    setImagePreview(null);
    setIsScanning(false);
    setIsDragging(false);
    setStep("upload");
    setError("");
    setName("");
    setGenericName("");
    setManufacturer("");
    setCategory("other");
    setDosage("");
    setFrequency("Once Daily");
    setDoctor("");
    setPackagingInfo("");
    setNotes("");
  };

  const handleClose = () => {
    handleReset();
    onClose();
  };

  const processImage = async (file: File) => {
    setIsScanning(true);
    setError("");
    try {
      const res = await medicationsApi.classifyImage(file);
      const data: ClassifiedData = res.data;

      setName(data.name || "");
      setGenericName(data.generic_name || "");
      setManufacturer(data.manufacturer || "");
      setCategory(data.category || "other");
      setDosage(data.dosage || "");
      setFrequency(data.frequency || "Once Daily");
      setDoctor(data.prescribing_doctor || "");
      setPackagingInfo(data.packaging_info || "");
      setNotes(data.notes || "");
      setConfidenceScore(data.confidence_score || 0.95);

      setStep("review");
    } catch (err: unknown) {
      const detail = (
        err as { response?: { data?: { detail?: unknown } } }
      )?.response?.data?.detail;
      const errorMsg = Array.isArray(detail)
        ? detail
            .map((d: { msg?: string }) => d?.msg || JSON.stringify(d))
            .join("; ")
        : typeof detail === "string"
          ? detail
          : "Failed to process medicine image. Please try again or fill manually.";
      setError(errorMsg);
    } finally {
      setIsScanning(false);
    }
  };

  const handleFileChange = (file: File) => {
    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file (PNG, JPG, WEBP).");
      return;
    }
    setError("");
    setSelectedFile(file);

    const reader = new FileReader();
    reader.onload = () => {
      setImagePreview(reader.result as string);
    };
    reader.readAsDataURL(file);
    processImage(file);
  };

  const handleConfirmSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError("Medicine name is required.");
      return;
    }
    if (!dosage.trim()) {
      setError("Dosage (e.g., 500mg) is required.");
      return;
    }

    setIsSubmitting(true);
    setError("");

    try {
      await medicationsApi.create({
        name: name.trim(),
        generic_name: genericName.trim() || undefined,
        manufacturer: manufacturer.trim() || undefined,
        category,
        dosage: dosage.trim(),
        frequency: frequency.trim(),
        status: "active",
        started_at: new Date().toISOString(),
        prescribing_doctor: doctor.trim() || undefined,
        packaging_info: packagingInfo.trim() || undefined,
        notes: notes.trim() || undefined,
      });
      onSuccess();
      handleClose();
    } catch (err: unknown) {
      const detail = (
        err as { response?: { data?: { detail?: string } } }
      )?.response?.data?.detail;
      setError(detail || "Failed to save medication.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open && !isScanning && !isSubmitting) handleClose();
      }}
    >
      <DialogContent
        className={cn(
          "flex max-h-[92vh] flex-col gap-0 overflow-hidden p-0 transition-all duration-200",
          step === "review" ? "sm:max-w-[860px]" : "sm:max-w-[540px]"
        )}
      >
        <DialogHeader className="shrink-0 border-b border-border bg-surface-2/60 px-6 py-4">
          <div className="flex items-center gap-3 pr-8">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-md)] bg-primary-soft text-primary">
              <Camera className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <DialogTitle className="flex items-center gap-1.5 text-base">
                <span>Scan Medicine Packet</span>
                <Sparkles
                  className="h-4 w-4 text-primary"
                  aria-hidden="true"
                />
              </DialogTitle>
              <DialogDescription className="mt-0.5 text-xs">
                {step === "upload"
                  ? "Upload a photo of your medicine box, strip, or bottle to extract exact refill details."
                  : "Review and confirm AI-extracted medicine packet information before saving."}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        {step === "upload" ? (
          <div className="flex-1 space-y-4 overflow-y-auto px-6 py-5">
            {error && (
              <Alert variant="danger">
                <AlertCircle className="h-4 w-4" aria-hidden="true" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {isScanning ? (
              <div className="flex flex-col items-center justify-center gap-4 py-12 text-center">
                <Spinner size="lg" />
                <div className="space-y-1 max-w-sm">
                  <h4 className="text-base font-semibold text-foreground">
                    Reading label…
                  </h4>
                  <p className="text-xs leading-5 text-muted-foreground">
                    Extracting brand name, active chemical formula,
                    manufacturer, strength, dosage form, and packaging details.
                  </p>
                </div>
              </div>
            ) : (
              <>
                <div
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      fileInputRef.current?.click();
                    }
                  }}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setIsDragging(false);
                    if (e.dataTransfer.files?.[0]) {
                      handleFileChange(e.dataTransfer.files[0]);
                    }
                  }}
                  onClick={() => fileInputRef.current?.click()}
                  className={cn(
                    "flex cursor-pointer flex-col items-center justify-center gap-3 rounded-[var(--radius-lg)] border-2 border-dashed px-6 py-10 text-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    isDragging
                      ? "border-primary bg-primary-soft"
                      : "border-border-strong bg-surface-2/40 hover:border-primary/50 hover:bg-primary-soft/50"
                  )}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files?.[0]) {
                        handleFileChange(e.target.files[0]);
                      }
                    }}
                  />
                  <div className="flex h-12 w-12 items-center justify-center rounded-[var(--radius-lg)] border border-border bg-surface text-primary shadow-sm">
                    <UploadCloud className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm font-semibold text-foreground">
                      Upload or drag &amp; drop medicine packet image
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Supports medicine boxes, blister strips, bottles, or lab
                      tags (PNG, JPG, WEBP)
                    </p>
                  </div>
                  <Button type="button" variant="primary" size="sm">
                    Choose Photo / File
                  </Button>
                </div>

                <div className="flex items-start gap-3 rounded-[var(--radius-lg)] border border-border bg-surface-2/60 p-4 text-xs text-muted-foreground">
                  <Info
                    className="mt-0.5 h-4 w-4 shrink-0 text-primary"
                    aria-hidden="true"
                  />
                  <div className="space-y-1">
                    <p className="font-semibold text-foreground">
                      Tips for accurate extraction
                    </p>
                    <ul className="list-disc space-y-0.5 pl-4">
                      <li>
                        Ensure medicine brand name &amp; composition text are
                        clear and readable.
                      </li>
                      <li>
                        Photograph the front label or composition details on the
                        box or strip.
                      </li>
                      <li>
                        You will be asked to confirm and edit all details before
                        saving.
                      </li>
                    </ul>
                  </div>
                </div>
              </>
            )}
          </div>
        ) : (
          <form
            onSubmit={handleConfirmSave}
            className="flex min-h-0 flex-1 flex-col"
          >
            <div className="flex-1 space-y-4 overflow-y-auto px-6 py-5">
              {error && (
                <Alert variant="danger">
                  <AlertCircle className="h-4 w-4" aria-hidden="true" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <Alert variant="success">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                <div className="flex flex-wrap items-center justify-between gap-2 w-full">
                  <div>
                    <AlertTitle className="text-xs font-semibold">
                      AI Classification Complete
                    </AlertTitle>
                    <AlertDescription className="text-xs">
                      Please review and confirm the extracted details below.
                    </AlertDescription>
                  </div>
                  <Badge variant="success" className="font-mono">
                    {(confidenceScore * 100).toFixed(0)}% Confidence
                  </Badge>
                </div>
              </Alert>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-[260px_1fr]">
                {/* Left: Preview */}
                <div className="space-y-2.5">
                  <div className="flex max-h-[320px] min-h-[180px] items-center justify-center overflow-hidden rounded-[var(--radius-lg)] border border-border bg-surface-2">
                    {imagePreview ? (
                      <img
                        src={imagePreview}
                        alt="Medicine packet scan"
                        className="max-h-[320px] w-full object-contain"
                      />
                    ) : (
                      <span className="p-6 text-xs text-subtle-foreground">
                        No Image Preview
                      </span>
                    )}
                  </div>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={handleReset}
                    className="w-full"
                  >
                    <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                    Scan Different Image
                  </Button>
                </div>

                {/* Right: Editable Fields */}
                <div className="space-y-3.5">
                  <div className="space-y-1.5">
                    <Label htmlFor="scan-name">Brand / Medicine Name *</Label>
                    <Input
                      id="scan-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Augmentin 625 Duo, Metformin 500"
                      required
                      className="font-semibold"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label
                      htmlFor="scan-generic"
                      className="flex items-center gap-1.5 text-xs text-muted-foreground"
                    >
                      <FlaskConical
                        className="h-3.5 w-3.5 text-primary"
                        aria-hidden="true"
                      />
                      Active Chemical Composition / Formula
                    </Label>
                    <Input
                      id="scan-generic"
                      type="text"
                      value={genericName}
                      onChange={(e) => setGenericName(e.target.value)}
                      placeholder="e.g. Amoxicillin 500mg + Potassium Clavulanate 125mg"
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label
                        htmlFor="scan-manufacturer"
                        className="flex items-center gap-1.5 text-xs text-muted-foreground"
                      >
                        <Building2 className="h-3 w-3" aria-hidden="true" />
                        Manufacturer / Pharma
                      </Label>
                      <Input
                        id="scan-manufacturer"
                        type="text"
                        value={manufacturer}
                        onChange={(e) => setManufacturer(e.target.value)}
                        placeholder="e.g. GlaxoSmithKline"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label
                        htmlFor="scan-category"
                        className="text-xs text-muted-foreground"
                      >
                        Condition Category
                      </Label>
                      <Select
                        id="scan-category"
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                      >
                        <option value="diabetes">Diabetes</option>
                        <option value="lipid">Cholesterol</option>
                        <option value="vital">Blood Pressure</option>
                        <option value="thyroid">Thyroid</option>
                        <option value="vitamin">Vitamin</option>
                        <option value="kidney">Kidney</option>
                        <option value="other">Other / Antibiotic</option>
                      </Select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label htmlFor="scan-dosage">Dosage / Form *</Label>
                      <Input
                        id="scan-dosage"
                        type="text"
                        value={dosage}
                        onChange={(e) => setDosage(e.target.value)}
                        placeholder="e.g. 625 mg Tablet"
                        required
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="scan-frequency">
                        Frequency / Schedule
                      </Label>
                      <Select
                        id="scan-frequency"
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
                        <option value="Three Times Daily">
                          Three Times Daily
                        </option>
                        <option value="Once Weekly">Once Weekly</option>
                        <option value="As Needed (PRN)">As Needed</option>
                      </Select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label
                        htmlFor="scan-packaging"
                        className="flex items-center gap-1.5 text-xs text-muted-foreground"
                      >
                        <PackageCheck className="h-3 w-3" aria-hidden="true" />
                        Packaging Details
                      </Label>
                      <Input
                        id="scan-packaging"
                        type="text"
                        value={packagingInfo}
                        onChange={(e) => setPackagingInfo(e.target.value)}
                        placeholder="e.g. Strip of 10 Tablets"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label
                        htmlFor="scan-doctor"
                        className="text-xs text-muted-foreground"
                      >
                        Doctor / Clinic
                      </Label>
                      <Input
                        id="scan-doctor"
                        type="text"
                        value={doctor}
                        onChange={(e) => setDoctor(e.target.value)}
                        placeholder="e.g. Dr. A. Sharma"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label
                      htmlFor="scan-notes"
                      className="text-xs text-muted-foreground"
                    >
                      Instructions &amp; Precautions
                    </Label>
                    <Input
                      id="scan-notes"
                      type="text"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="e.g. Take with water after meal. Store below 25°C."
                    />
                  </div>
                </div>
              </div>
            </div>

            <DialogFooter className="shrink-0 border-t border-border bg-surface px-6 py-4">
              <Button
                type="button"
                variant="secondary"
                onClick={handleReset}
                disabled={isSubmitting}
              >
                Cancel / Re-scan
              </Button>
              <Button
                type="submit"
                variant="primary"
                isLoading={isSubmitting}
              >
                {!isSubmitting && (
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                )}
                {isSubmitting
                  ? "Saving Medication..."
                  : "Confirm & Save Medication"}
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
