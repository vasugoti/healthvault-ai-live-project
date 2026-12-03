import type { HealthZone } from "@/lib/healthRanges";

export interface MetricItem {
  id: string;
  metric_name: string;
  metric_category: string;
  value: number;
  unit: string;
  measured_at: string | null;
  verification_status: string;
  document_id: string;
  reference_range_low?: number | null;
  reference_range_high?: number | null;
}

export interface MeasurementItem {
  id: string;
  value: number;
  unit: string;
  measured_at: string | null;
  verification_status: string;
  document_id: string;
  document_filename: string | null;
  source_page: number | null;
  metric_name?: string;
  metric_category?: string;
  reference_range_low?: number | null;
  reference_range_high?: number | null;
  notes?: string | null;
}

export interface MetricSummary {
  count: number;
  first_measured_at: string | null;
  latest_measured_at: string | null;
  min_value: number | null;
  max_value: number | null;
  first_value: number | null;
  latest_value: number | null;
}

export interface MetricSeriesResponse {
  metric_name: string;
  metric_category: string;
  unit: string;
  summary: MetricSummary;
  measurements: MeasurementItem[];
}

export interface MetricSeriesMeta {
  sparkValues: number[];
  previousValue: number | null;
  previousDate: string | null;
  refLow?: number | null;
  refHigh?: number | null;
}

const CATEGORY_LABELS: Record<string, string> = {
  blood: "Blood",
  lipid: "Lipids",
  vital: "Vitals",
  vitamin: "Vitamins",
  hormonal: "Hormones",
  thyroid: "Thyroid",
  diabetes: "Diabetes",
  kidney: "Kidney",
  liver: "Liver",
  urine: "Urine",
  heart: "Heart",
  other: "Other",
};

export function formatCategoryLabel(category: string): string {
  const key = category.toLowerCase();
  return CATEGORY_LABELS[key] ?? category.charAt(0).toUpperCase() + category.slice(1);
}

export function zoneToBadgeVariant(
  zone: HealthZone
): "success" | "warning" | "danger" {
  if (zone === "safe") return "success";
  if (zone === "moderate") return "warning";
  return "danger";
}

export function zoneTokenStyles(zone: HealthZone): {
  strokeVar: string;
  cardAccentClass: string;
  valueColorClass: string;
  panelClass: string;
} {
  if (zone === "safe") {
    return {
      strokeVar: "var(--success)",
      cardAccentClass: "border-l-4 border-l-success",
      valueColorClass: "text-foreground",
      panelClass: "border-success/25 bg-success-soft text-success",
    };
  }
  if (zone === "moderate") {
    return {
      strokeVar: "var(--warning)",
      cardAccentClass: "border-l-4 border-l-warning",
      valueColorClass: "text-warning",
      panelClass: "border-warning/30 bg-warning-soft text-warning",
    };
  }
  return {
    strokeVar: "var(--danger)",
    cardAccentClass: "border-l-4 border-l-danger",
    valueColorClass: "text-danger",
    panelClass: "border-danger/25 bg-danger-soft text-danger",
  };
}

export function stripAlertEmojis(text: string): string {
  return text.replace(/^[\s⚡⚠️🚨]+/u, "").trim();
}
