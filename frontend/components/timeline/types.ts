import {
  Activity,
  AlertTriangle,
  Bell,
  CheckCircle2,
  Clock,
  FileText,
  Pencil,
  Pill,
  Sparkles,
  Upload,
  User,
  type LucideIcon,
} from "lucide-react";

export interface TimelineEvent {
  id: string;
  event_type: string;
  title: string;
  description: string | null;
  document_id: string | null;
  metric_id: string | null;
  occurred_at: string;
  metadata: Record<string, unknown> | null;
}

export type TimelineEventCategory =
  | "all"
  | "record"
  | "metric"
  | "medication"
  | "reminder"
  | "ai"
  | "account";

export type DateRangePreset =
  | "all"
  | "7d"
  | "30d"
  | "90d"
  | "this_year"
  | "custom";

export interface EventPresentation {
  category: Exclude<TimelineEventCategory, "all">;
  label: string;
  icon: LucideIcon;
  nodeClassName: string;
  badgeVariant: "default" | "success" | "warning" | "danger" | "info" | "neutral";
}

export function getEventCategory(
  eventType: string
): Exclude<TimelineEventCategory, "all"> {
  const normalized = eventType.toLowerCase();
  if (normalized.startsWith("document_") || normalized.startsWith("record")) {
    return "record";
  }
  if (normalized.startsWith("metric")) {
    return "metric";
  }
  if (normalized.startsWith("medication") || normalized.startsWith("dose")) {
    return "medication";
  }
  if (normalized.startsWith("reminder")) {
    return "reminder";
  }
  if (
    normalized.startsWith("ai") ||
    normalized.startsWith("assistant") ||
    normalized.includes("note") ||
    normalized.includes("insight")
  ) {
    return "ai";
  }
  if (normalized.startsWith("account") || normalized.startsWith("user")) {
    return "account";
  }
  return "record";
}

const EXACT_PRESENTATIONS: Record<string, EventPresentation> = {
  document_uploaded: {
    category: "record",
    label: "Record uploaded",
    icon: Upload,
    nodeClassName: "border-primary/30 bg-primary-soft text-primary",
    badgeVariant: "default",
  },
  document_processed: {
    category: "record",
    label: "Record processed",
    icon: FileText,
    nodeClassName: "border-success/30 bg-success-soft text-success",
    badgeVariant: "success",
  },
  document_failed: {
    category: "record",
    label: "Processing failed",
    icon: AlertTriangle,
    nodeClassName: "border-danger/30 bg-danger-soft text-danger",
    badgeVariant: "danger",
  },
  metric_extracted: {
    category: "metric",
    label: "Metric extracted",
    icon: Activity,
    nodeClassName: "border-info/30 bg-info-soft text-info",
    badgeVariant: "info",
  },
  metric_verified: {
    category: "metric",
    label: "Metric verified",
    icon: CheckCircle2,
    nodeClassName: "border-success/30 bg-success-soft text-success",
    badgeVariant: "success",
  },
  metric_edited: {
    category: "metric",
    label: "Metric updated",
    icon: Pencil,
    nodeClassName: "border-warning/35 bg-warning-soft text-warning",
    badgeVariant: "warning",
  },
  account_created: {
    category: "account",
    label: "Account",
    icon: User,
    nodeClassName: "border-primary/30 bg-primary-soft text-primary",
    badgeVariant: "neutral",
  },
};

export function getEventPresentation(eventType: string): EventPresentation {
  const exact = EXACT_PRESENTATIONS[eventType];
  if (exact) return exact;

  const category = getEventCategory(eventType);
  switch (category) {
    case "record":
      return {
        category: "record",
        label: "Record",
        icon: FileText,
        nodeClassName: "border-primary/30 bg-primary-soft text-primary",
        badgeVariant: "default",
      };
    case "metric":
      return {
        category: "metric",
        label: "Metric",
        icon: Activity,
        nodeClassName: "border-info/30 bg-info-soft text-info",
        badgeVariant: "info",
      };
    case "medication":
      return {
        category: "medication",
        label: "Medication",
        icon: Pill,
        nodeClassName: "border-primary/30 bg-primary-soft text-primary",
        badgeVariant: "default",
      };
    case "reminder":
      return {
        category: "reminder",
        label: "Reminder",
        icon: Bell,
        nodeClassName: "border-warning/35 bg-warning-soft text-warning",
        badgeVariant: "warning",
      };
    case "ai":
      return {
        category: "ai",
        label: "AI note",
        icon: Sparkles,
        nodeClassName: "border-info/30 bg-info-soft text-info",
        badgeVariant: "info",
      };
    case "account":
      return {
        category: "account",
        label: "Account",
        icon: User,
        nodeClassName: "border-border-strong bg-surface-2 text-muted-foreground",
        badgeVariant: "neutral",
      };
    default:
      return {
        category: "record",
        label: "Activity",
        icon: Clock,
        nodeClassName: "border-border-strong bg-surface-2 text-muted-foreground",
        badgeVariant: "neutral",
      };
  }
}
