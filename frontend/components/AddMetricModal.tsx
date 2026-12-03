"use client";

import { useEffect, useState } from "react";
import {
  AlertCircle,
  Calendar,
  Clock,
  Edit2,
  HeartPulse,
  Plus,
} from "lucide-react";
import {
  Alert,
  AlertDescription,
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
} from "@/components/ui";
import { zoneToBadgeVariant, zoneTokenStyles } from "@/components/metrics/types";
import { metricsApi } from "@/lib/api";
import { getMetricZoneInfo } from "@/lib/healthRanges";
import { cn } from "@/lib/utils";

interface AddMetricModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  editMetric?: {
    id: string;
    metric_name: string;
    metric_category: string;
    value: number;
    unit: string;
    measured_at: string | null;
    reference_range_low?: number | null;
    reference_range_high?: number | null;
    notes?: string | null;
  } | null;
  presetMetric?: {
    metric_name: string;
    metric_category?: string;
    unit?: string;
  } | null;
}

const COMMON_METRICS = [
  { name: "Fasting Blood Glucose", category: "diabetes", unit: "mg/dL" },
  { name: "Post Prandial Glucose", category: "diabetes", unit: "mg/dL" },
  { name: "HbA1c", category: "diabetes", unit: "%" },
  { name: "Systolic Blood Pressure", category: "vital", unit: "mmHg" },
  { name: "Diastolic Blood Pressure", category: "vital", unit: "mmHg" },
  { name: "Heart Rate", category: "vital", unit: "bpm" },
  { name: "Body Weight", category: "vital", unit: "kg" },
  { name: "Total Cholesterol", category: "lipid", unit: "mg/dL" },
  { name: "LDL Cholesterol", category: "lipid", unit: "mg/dL" },
  { name: "HDL Cholesterol", category: "lipid", unit: "mg/dL" },
  { name: "Triglycerides", category: "lipid", unit: "mg/dL" },
  { name: "TSH", category: "thyroid", unit: "uIU/mL" },
  { name: "Vitamin D", category: "vitamin", unit: "ng/mL" },
  { name: "Vitamin B12", category: "vitamin", unit: "pg/mL" },
  { name: "Hemoglobin", category: "blood", unit: "g/dL" },
];

export default function AddMetricModal({
  isOpen,
  onClose,
  onSuccess,
  editMetric,
  presetMetric,
}: AddMetricModalProps) {
  const [metricName, setMetricName] = useState("");
  const [metricCategory, setMetricCategory] = useState("vital");
  const [value, setValue] = useState("");
  const [unit, setUnit] = useState("mg/dL");
  const [measuredDate, setMeasuredDate] = useState("");
  const [refLow, setRefLow] = useState("");
  const [refHigh, setRefHigh] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (editMetric) {
      setMetricName(editMetric.metric_name);
      setMetricCategory(editMetric.metric_category || "vital");
      setValue(String(editMetric.value));
      setUnit(editMetric.unit || "");
      if (editMetric.measured_at) {
        const d = new Date(editMetric.measured_at);
        setMeasuredDate(d.toISOString().slice(0, 16));
      } else {
        setMeasuredDate(new Date().toISOString().slice(0, 16));
      }
      setRefLow(
        editMetric.reference_range_low ? String(editMetric.reference_range_low) : ""
      );
      setRefHigh(
        editMetric.reference_range_high ? String(editMetric.reference_range_high) : ""
      );
      setNotes(editMetric.notes || "");
    } else if (presetMetric) {
      setMetricName(presetMetric.metric_name);
      setMetricCategory(presetMetric.metric_category || "vital");
      setValue("");
      setUnit(presetMetric.unit || "mg/dL");
      setMeasuredDate(new Date().toISOString().slice(0, 16));
      setRefLow("");
      setRefHigh("");
      setNotes("");
    } else {
      setMetricName("");
      setMetricCategory("vital");
      setValue("");
      setUnit("mg/dL");
      setMeasuredDate(new Date().toISOString().slice(0, 16));
      setRefLow("");
      setRefHigh("");
      setNotes("");
    }
    setError("");
  }, [
    isOpen,
    editMetric?.id,
    editMetric?.value,
    editMetric?.measured_at,
    presetMetric?.metric_name,
  ]);

  const handleSelectQuickMetric = (item: (typeof COMMON_METRICS)[0]) => {
    setMetricName(item.name);
    setMetricCategory(item.category);
    setUnit(item.unit);
  };

  const handleSetToday = () => {
    setMeasuredDate(new Date().toISOString().slice(0, 16));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!metricName.trim()) {
      setError("Please enter a metric name.");
      return;
    }
    const numVal = parseFloat(value);
    if (isNaN(numVal)) {
      setError("Please enter a valid numeric value.");
      return;
    }

    if (measuredDate) {
      const selected = new Date(measuredDate);
      const now = new Date();
      if (selected > now && selected.toDateString() !== now.toDateString()) {
        setError("Health measurement date cannot be in the future.");
        return;
      }
    }

    if (refLow && refHigh) {
      const lowVal = parseFloat(refLow);
      const highVal = parseFloat(refHigh);
      if (!isNaN(lowVal) && !isNaN(highVal) && lowVal > highVal) {
        setError("Reference range low value cannot be greater than high value.");
        return;
      }
    }

    setLoading(true);
    setError("");

    try {
      if (editMetric) {
        await metricsApi.update(editMetric.id, {
          metric_name: metricName.trim(),
          metric_category: metricCategory,
          value: numVal,
          unit: unit.trim(),
          measured_at: measuredDate
            ? new Date(measuredDate).toISOString()
            : undefined,
          reference_range_low: refLow ? parseFloat(refLow) : undefined,
          reference_range_high: refHigh ? parseFloat(refHigh) : undefined,
          notes: notes.trim() || undefined,
        });
      } else {
        await metricsApi.createManual({
          metric_name: metricName.trim(),
          metric_category: metricCategory,
          value: numVal,
          unit: unit.trim(),
          measured_at: measuredDate
            ? new Date(measuredDate).toISOString()
            : new Date().toISOString(),
          reference_range_low: refLow ? parseFloat(refLow) : undefined,
          reference_range_high: refHigh ? parseFloat(refHigh) : undefined,
          notes: notes.trim() || undefined,
        });
      }
      onSuccess();
      onClose();
    } catch (err: unknown) {
      const detail = (
        err as { response?: { data?: { detail?: string } } }
      )?.response?.data?.detail;
      setError(detail || "Failed to save metric entry.");
    } finally {
      setLoading(false);
    }
  };

  const isPreset = Boolean(presetMetric) && !editMetric;
  const parsedLiveVal = parseFloat(value);
  const showLiveCheck = !isNaN(parsedLiveVal) && Boolean(metricName.trim());
  const liveZone = showLiveCheck
    ? getMetricZoneInfo(
        metricName,
        parsedLiveVal,
        unit,
        refLow ? parseFloat(refLow) : null,
        refHigh ? parseFloat(refHigh) : null
      )
    : null;

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open && !loading) onClose();
      }}
    >
      <DialogContent className="sm:max-w-[540px] max-h-[90vh] overflow-y-auto p-0 gap-0">
        <DialogHeader className="border-b border-border bg-surface-2/60 px-6 py-4">
          <div className="flex items-center gap-3 pr-8">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-md)] bg-primary-soft text-primary">
              {editMetric ? (
                <Edit2 className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Plus className="h-4 w-4" aria-hidden="true" />
              )}
            </div>
            <div className="min-w-0">
              <DialogTitle className="text-base">
                {editMetric
                  ? "Edit Health Entry"
                  : isPreset
                    ? `Add Reading for ${presetMetric?.metric_name}`
                    : "Add Health Record"}
              </DialogTitle>
              <DialogDescription className="mt-0.5 text-xs">
                {editMetric
                  ? "Modify value or change recorded date"
                  : isPreset
                    ? `Log a new past or live reading for ${presetMetric?.metric_name}`
                    : "Manually log a past lab test or live measurement"}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 px-6 py-5">
          {error && (
            <Alert variant="danger">
              <AlertCircle className="h-4 w-4" aria-hidden="true" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {!editMetric && !isPreset && (
            <div className="space-y-2">
              <Label className="text-xs text-muted-foreground">
                Quick Presets
              </Label>
              <div className="flex max-h-24 flex-wrap gap-1.5 overflow-y-auto">
                {COMMON_METRICS.slice(0, 8).map((item) => {
                  const active = metricName === item.name;
                  return (
                    <button
                      key={item.name}
                      type="button"
                      onClick={() => handleSelectQuickMetric(item)}
                      className={cn(
                        "rounded-full border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        active
                          ? "border-primary/40 bg-primary-soft text-primary"
                          : "border-border bg-surface text-muted-foreground hover:bg-surface-2 hover:text-foreground"
                      )}
                    >
                      {item.name}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {isPreset && (
            <div className="flex items-center justify-between gap-3 rounded-[var(--radius-md)] border border-primary/20 bg-primary-soft px-3.5 py-2.5 text-xs">
              <span className="font-medium text-foreground">
                Recording: <strong className="font-semibold">{metricName}</strong>
              </span>
              <Badge variant="default" className="capitalize">
                {metricCategory}
              </Badge>
            </div>
          )}

          {!isPreset && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="metric-name">Metric Name *</Label>
                <Input
                  id="metric-name"
                  type="text"
                  placeholder="e.g. Fasting Glucose"
                  value={metricName}
                  onChange={(e) => setMetricName(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="metric-category">Category</Label>
                <Select
                  id="metric-category"
                  value={metricCategory}
                  onChange={(e) => setMetricCategory(e.target.value)}
                >
                  <option value="vital">Vital</option>
                  <option value="blood">Blood</option>
                  <option value="diabetes">Diabetes</option>
                  <option value="lipid">Lipid</option>
                  <option value="thyroid">Thyroid</option>
                  <option value="kidney">Kidney</option>
                  <option value="liver">Liver</option>
                  <option value="vitamin">Vitamin</option>
                  <option value="urine">Urine</option>
                  <option value="other">Other</option>
                </Select>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="metric-value">Measured Value *</Label>
              <Input
                id="metric-value"
                type="number"
                step="any"
                placeholder="e.g. 96.0"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                required
                autoFocus
                className="font-mono"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="metric-unit">Unit *</Label>
              <Input
                id="metric-unit"
                type="text"
                placeholder="e.g. mg/dL, kg, bpm"
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                required
              />
            </div>
          </div>

          {liveZone && (
            <div
              className={cn(
                "flex items-center justify-between gap-2 rounded-[var(--radius-md)] border px-3 py-2 text-xs",
                zoneTokenStyles(liveZone.zone).panelClass
              )}
            >
              <div className="flex items-center gap-2 min-w-0">
                <HeartPulse className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="truncate">
                  Live Range Check: <strong>{liveZone.label}</strong> (
                  {liveZone.rangeText})
                </span>
              </div>
              <Badge
                variant={zoneToBadgeVariant(liveZone.zone)}
                className="shrink-0 uppercase"
              >
                {liveZone.zone}
              </Badge>
            </div>
          )}

          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <Label
                htmlFor="metric-measured-at"
                className="flex items-center gap-1.5"
              >
                <Calendar
                  className="h-3.5 w-3.5 text-primary"
                  aria-hidden="true"
                />
                Date &amp; Time Measured *
              </Label>
              <Button
                type="button"
                variant="link"
                size="sm"
                onClick={handleSetToday}
                className="h-auto text-xs"
              >
                <Clock className="h-3 w-3" aria-hidden="true" />
                Set Live (Now)
              </Button>
            </div>
            <Input
              id="metric-measured-at"
              type="datetime-local"
              value={measuredDate}
              onChange={(e) => setMeasuredDate(e.target.value)}
              required
              className="font-mono"
            />
            <p className="text-[11px] text-subtle-foreground">
              Choose a past date for historical lab records, or leave as current
              time for live readings.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="metric-ref-low" className="text-xs text-muted-foreground">
                Ref Range Low (Optional)
              </Label>
              <Input
                id="metric-ref-low"
                type="number"
                step="any"
                placeholder="e.g. 70"
                value={refLow}
                onChange={(e) => setRefLow(e.target.value)}
                className="font-mono"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="metric-ref-high" className="text-xs text-muted-foreground">
                Ref Range High (Optional)
              </Label>
              <Input
                id="metric-ref-high"
                type="number"
                step="any"
                placeholder="e.g. 110"
                value={refHigh}
                onChange={(e) => setRefHigh(e.target.value)}
                className="font-mono"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="metric-notes">Notes (Optional)</Label>
            <Input
              id="metric-notes"
              type="text"
              placeholder="e.g. Measured at home digital meter / Fasting"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          <DialogFooter className="border-t border-border pt-4">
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
                : editMetric
                  ? "Save Changes"
                  : "Add Record"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
