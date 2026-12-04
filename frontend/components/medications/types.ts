export interface MedicationItem {
  id: string;
  name: string;
  category: string;
  dosage: string;
  frequency: string;
  status: string;
  started_at: string | null;
  ended_at: string | null;
  prescribing_doctor: string | null;
  generic_name?: string | null;
  manufacturer?: string | null;
  packaging_info?: string | null;
  notes: string | null;
  created_at?: string;
  updated_at?: string;
}

export const CONDITION_CATEGORIES: { value: string; label: string }[] = [
  { value: "all", label: "All Conditions" },
  { value: "diabetes", label: "Diabetes" },
  { value: "lipid", label: "Cholesterol" },
  { value: "vital", label: "Blood Pressure" },
  { value: "thyroid", label: "Thyroid" },
  { value: "vitamin", label: "Vitamins" },
  { value: "kidney", label: "Kidney" },
  { value: "other", label: "Other" },
];

export function getConditionLabel(category: string): string {
  const found = CONDITION_CATEGORIES.find((c) => c.value === category);
  if (found) return found.label;
  return category.charAt(0).toUpperCase() + category.slice(1);
}

export function getCategoryAccentClass(
  category: string,
  isDiscontinued: boolean
): string {
  if (isDiscontinued) return "border-l-4 border-l-border-strong";
  switch (category) {
    case "vital":
    case "thyroid":
      return "border-l-4 border-l-primary";
    case "vitamin":
      return "border-l-4 border-l-success";
    case "diabetes":
      return "border-l-4 border-l-warning";
    case "kidney":
      return "border-l-4 border-l-danger";
    case "lipid":
      return "border-l-4 border-l-info";
    default:
      return "border-l-4 border-l-primary";
  }
}

export function getSchedulePills(frequency: string): string[] {
  const trimmed = frequency.trim();
  if (!trimmed) return [];

  const parenMatch = trimmed.match(/^([^(]+)\(([^)]+)\)$/);
  if (parenMatch) {
    const base = parenMatch[1].trim();
    const timing = parenMatch[2].trim();
    return timing ? [base, timing] : [base];
  }

  return [trimmed];
}
