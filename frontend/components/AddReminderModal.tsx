"use client";

import { useEffect, useState } from "react";
import {
  AlertCircle,
  Bell,
  Calendar,
  Clock,
  Plus,
  RefreshCw,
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
  Textarea,
} from "@/components/ui";
import { remindersApi } from "@/lib/api";
import { cn } from "@/lib/utils";

export interface ReminderItem {
  id: string;
  title: string;
  category: string;
  reminder_type: string;
  frequency_value: number | null;
  frequency_unit: string | null;
  next_due_date: string;
  last_completed_date: string | null;
  notes: string | null;
  notify_before_days: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

interface AddReminderModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  editReminder?: ReminderItem | null;
}

const COMMON_PRESETS = [
  {
    title: "HbA1c Diabetes Report",
    category: "diabetes",
    type: "recurring",
    val: 3,
    unit: "months",
  },
  {
    title: "Fasting Blood Sugar",
    category: "diabetes",
    type: "recurring",
    val: 2,
    unit: "months",
  },
  {
    title: "Lipid Profile Panel",
    category: "lipid",
    type: "recurring",
    val: 6,
    unit: "months",
  },
  {
    title: "Thyroid Profile (TSH)",
    category: "thyroid",
    type: "recurring",
    val: 6,
    unit: "months",
  },
  {
    title: "Annual Health Checkup",
    category: "doctor_visit",
    type: "recurring",
    val: 1,
    unit: "years",
  },
  {
    title: "Lab Blood Test Appointment",
    category: "blood_test",
    type: "one_time",
    val: 1,
    unit: "months",
  },
];

export default function AddReminderModal({
  isOpen,
  onClose,
  onSuccess,
  editReminder,
}: AddReminderModalProps) {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("diabetes");
  const [reminderType, setReminderType] = useState("recurring");
  const [frequencyVal, setFrequencyVal] = useState(2);
  const [frequencyUnit, setFrequencyUnit] = useState("months");
  const [nextDueDate, setNextDueDate] = useState("");
  const [notes, setNotes] = useState("");
  const [notifyBeforeDays, setNotifyBeforeDays] = useState(1);
  const [isActive, setIsActive] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (editReminder) {
      setTitle(editReminder.title);
      setCategory(editReminder.category || "diabetes");
      setReminderType(editReminder.reminder_type || "recurring");
      setFrequencyVal(editReminder.frequency_value ?? 2);
      setFrequencyUnit(editReminder.frequency_unit || "months");
      setNextDueDate(
        editReminder.next_due_date
          ? editReminder.next_due_date.slice(0, 10)
          : ""
      );
      setNotes(editReminder.notes || "");
      setNotifyBeforeDays(editReminder.notify_before_days ?? 1);
      setIsActive(editReminder.is_active ?? true);
    } else {
      setTitle("");
      setCategory("diabetes");
      setReminderType("recurring");
      setFrequencyVal(2);
      setFrequencyUnit("months");
      const defaultDate = new Date();
      defaultDate.setMonth(defaultDate.getMonth() + 2);
      setNextDueDate(defaultDate.toISOString().slice(0, 10));
      setNotes("");
      setNotifyBeforeDays(1);
      setIsActive(true);
    }
    setError("");
  }, [editReminder, isOpen]);

  const handleSelectPreset = (preset: (typeof COMMON_PRESETS)[0]) => {
    setTitle(preset.title);
    setCategory(preset.category);
    setReminderType(preset.type);
    setFrequencyVal(preset.val);
    setFrequencyUnit(preset.unit);

    const now = new Date();
    if (preset.unit === "days") now.setDate(now.getDate() + preset.val);
    else if (preset.unit === "weeks")
      now.setDate(now.getDate() + preset.val * 7);
    else if (preset.unit === "years")
      now.setFullYear(now.getFullYear() + preset.val);
    else now.setMonth(now.getMonth() + preset.val);

    setNextDueDate(now.toISOString().slice(0, 10));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError("Please enter reminder title.");
      return;
    }
    if (!nextDueDate) {
      setError("Please select the next due date.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      if (editReminder) {
        await remindersApi.update(editReminder.id, {
          title,
          category,
          reminder_type: reminderType,
          frequency_value:
            reminderType === "recurring" ? frequencyVal : undefined,
          frequency_unit:
            reminderType === "recurring" ? frequencyUnit : undefined,
          next_due_date: nextDueDate,
          notes,
          notify_before_days: notifyBeforeDays,
          is_active: isActive,
        });
      } else {
        await remindersApi.create({
          title,
          category,
          reminder_type: reminderType,
          frequency_value:
            reminderType === "recurring" ? frequencyVal : undefined,
          frequency_unit:
            reminderType === "recurring" ? frequencyUnit : undefined,
          next_due_date: nextDueDate,
          notes,
          notify_before_days: notifyBeforeDays,
          is_active: isActive,
        });
      }
      onSuccess();
      onClose();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { detail?: string } } })?.response?.data
          ?.detail || "Failed to save reminder. Please try again.";
      setError(msg);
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
      <DialogContent className="flex max-h-[90vh] flex-col gap-0 overflow-hidden p-0 sm:max-w-[580px]">
        <DialogHeader className="shrink-0 border-b border-border bg-surface-2/60 px-6 py-4">
          <div className="flex items-center gap-3 pr-8">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-md)] bg-primary-soft text-primary">
              <Bell className="h-4 w-4" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <DialogTitle className="text-base">
                {editReminder ? "Edit Test Reminder" : "Schedule Test Reminder"}
              </DialogTitle>
              <DialogDescription className="mt-0.5 text-xs">
                Set up recurring health report tests or one-time date alerts
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <form
          onSubmit={handleSubmit}
          className="flex min-h-0 flex-1 flex-col"
        >
          <div className="flex-1 space-y-4 overflow-y-auto px-6 py-5">
            {error && (
              <Alert variant="danger">
                <AlertCircle className="h-4 w-4" aria-hidden="true" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {!editReminder && (
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">
                  Quick Test Presets
                </Label>
                <div className="flex flex-wrap gap-1.5">
                  {COMMON_PRESETS.map((p) => {
                    const active = title === p.title;
                    return (
                      <button
                        key={p.title}
                        type="button"
                        onClick={() => handleSelectPreset(p)}
                        className={cn(
                          "rounded-full border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                          active
                            ? "border-primary/40 bg-primary-soft text-primary"
                            : "border-border bg-surface text-muted-foreground hover:bg-surface-2 hover:text-foreground"
                        )}
                      >
                        + {p.title}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="reminder-title">Reminder Title *</Label>
              <Input
                id="reminder-title"
                type="text"
                placeholder="e.g., Diabetes HbA1c Test, Lipid Panel Report"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Reminder Schedule</Label>
                <div className="grid grid-cols-2 gap-1 rounded-[var(--radius-md)] border border-border bg-surface-2 p-1">
                  <button
                    type="button"
                    onClick={() => setReminderType("recurring")}
                    className={cn(
                      "inline-flex items-center justify-center gap-1.5 rounded-[var(--radius-sm)] border-0 py-1.5 text-xs font-medium transition-all cursor-pointer",
                      reminderType === "recurring"
                        ? "bg-surface text-primary shadow-sm"
                        : "bg-transparent text-muted-foreground hover:text-foreground"
                    )}
                  >
                    <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                    Recurring
                  </button>
                  <button
                    type="button"
                    onClick={() => setReminderType("one_time")}
                    className={cn(
                      "inline-flex items-center justify-center gap-1.5 rounded-[var(--radius-sm)] border-0 py-1.5 text-xs font-medium transition-all cursor-pointer",
                      reminderType === "one_time"
                        ? "bg-surface text-primary shadow-sm"
                        : "bg-transparent text-muted-foreground hover:text-foreground"
                    )}
                  >
                    <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                    One-time
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="reminder-category">Category</Label>
                <Select
                  id="reminder-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  <option value="diabetes">Diabetes &amp; Glucose</option>
                  <option value="blood_test">Blood &amp; CBC</option>
                  <option value="lipid">Lipid &amp; Heart</option>
                  <option value="thyroid">Thyroid Panel</option>
                  <option value="doctor_visit">
                    Doctor Visit &amp; Consultation
                  </option>
                  <option value="other">Other Health Test</option>
                </Select>
              </div>
            </div>

            {reminderType === "recurring" && (
              <div className="space-y-2.5 rounded-[var(--radius-lg)] border border-primary/20 bg-primary-soft p-3.5">
                <Label className="text-xs font-semibold text-primary">
                  Repeat Frequency
                </Label>
                <div className="flex items-center gap-2.5">
                  <span className="text-xs text-muted-foreground">Every</span>
                  <div className="w-20">
                    <Input
                      type="number"
                      min={1}
                      max={99}
                      aria-label="Repeat interval"
                      value={frequencyVal}
                      onChange={(e) =>
                        setFrequencyVal(parseInt(e.target.value, 10) || 1)
                      }
                      className="text-center font-mono font-semibold"
                    />
                  </div>
                  <div className="flex-1">
                    <Select
                      aria-label="Repeat unit"
                      value={frequencyUnit}
                      onChange={(e) => setFrequencyUnit(e.target.value)}
                    >
                      <option value="days">Days</option>
                      <option value="weeks">Weeks</option>
                      <option value="months">Months</option>
                      <option value="years">Years</option>
                    </Select>
                  </div>
                </div>
                <p className="text-[11px] text-muted-foreground">
                  When marked completed, the next due date automatically shifts
                  forward by {frequencyVal} {frequencyUnit}.
                </p>
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="reminder-due-date">
                  {reminderType === "recurring"
                    ? "First / Next Due Date *"
                    : "Target Test Date *"}
                </Label>
                <Input
                  id="reminder-due-date"
                  type="date"
                  value={nextDueDate}
                  onChange={(e) => setNextDueDate(e.target.value)}
                  required
                  className="font-mono"
                />
              </div>

              <div className="space-y-1.5">
                <Label
                  htmlFor="reminder-notify"
                  className="flex items-center gap-1.5"
                >
                  <Clock
                    className="h-3.5 w-3.5 text-primary"
                    aria-hidden="true"
                  />
                  When to Notify *
                </Label>
                <Select
                  id="reminder-notify"
                  value={notifyBeforeDays}
                  onChange={(e) =>
                    setNotifyBeforeDays(parseInt(e.target.value, 10) || 0)
                  }
                >
                  <option value={1}>1 day before (Default)</option>
                  <option value={0}>On the due date (Same day)</option>
                  <option value={2}>2 days before</option>
                  <option value={3}>3 days before</option>
                  <option value={7}>1 week before (7 days)</option>
                  <option value={14}>2 weeks before (14 days)</option>
                </Select>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="reminder-notes">
                Notes &amp; Fasting / Prep Instructions (Optional)
              </Label>
              <Textarea
                id="reminder-notes"
                rows={2}
                placeholder="e.g. 10-hour fasting required, take report to Dr. Smith..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>
          </div>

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
              {!loading && !editReminder && (
                <Plus className="h-4 w-4" aria-hidden="true" />
              )}
              {loading
                ? "Saving..."
                : editReminder
                  ? "Save Changes"
                  : "Set Reminder"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
