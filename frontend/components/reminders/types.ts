import type { ReminderItem } from "@/components/AddReminderModal";

export type { ReminderItem };

export const REMINDER_CATEGORIES: { value: string; label: string }[] = [
  { value: "all", label: "All Categories" },
  { value: "diabetes", label: "Diabetes & Glucose" },
  { value: "blood_test", label: "Blood & Lab Reports" },
  { value: "lipid", label: "Lipid & Cholesterol" },
  { value: "thyroid", label: "Thyroid Panel" },
  { value: "doctor_visit", label: "Doctor Visit" },
  { value: "other", label: "Other Tests" },
];

export function getReminderCategoryLabel(category: string): string {
  const found = REMINDER_CATEGORIES.find((c) => c.value === category);
  return found ? found.label : category;
}

export function getReminderBadgeVariant(
  category: string
): "default" | "info" | "warning" | "success" | "neutral" {
  switch (category) {
    case "diabetes":
    case "doctor_visit":
      return "warning";
    case "blood_test":
      return "default";
    case "lipid":
      return "info";
    case "thyroid":
      return "success";
    default:
      return "neutral";
  }
}
