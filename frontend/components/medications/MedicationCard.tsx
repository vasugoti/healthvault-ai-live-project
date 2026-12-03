"use client";

import { format, isValid, parseISO } from "date-fns";
import {
  Building2,
  Clock,
  Droplets,
  Edit2,
  FlaskConical,
  MoreHorizontal,
  PackageCheck,
  Pill,
  Power,
  Syringe,
  Trash2,
  User,
  Wind,
} from "lucide-react";
import {
  Badge,
  Button,
  Card,
  CardContent,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui";
import { cn } from "@/lib/utils";
import {
  getCategoryAccentClass,
  getConditionLabel,
  getSchedulePills,
  type MedicationItem,
} from "./types";

function MedicationFormIcon({
  dosage,
  packagingInfo,
}: {
  dosage: string;
  packagingInfo?: string | null;
}) {
  const combined = `${dosage} ${packagingInfo || ""}`.toLowerCase();
  if (
    combined.includes("syrup") ||
    combined.includes("liquid") ||
    combined.includes("drop") ||
    combined.includes("ml") ||
    combined.includes("solution")
  ) {
    return <Droplets className="h-4 w-4" aria-hidden="true" />;
  }
  if (
    combined.includes("inject") ||
    combined.includes("insulin") ||
    combined.includes("pen") ||
    combined.includes("vial")
  ) {
    return <Syringe className="h-4 w-4" aria-hidden="true" />;
  }
  if (combined.includes("inhaler") || combined.includes("spray")) {
    return <Wind className="h-4 w-4" aria-hidden="true" />;
  }
  return <Pill className="h-4 w-4" aria-hidden="true" />;
}

export interface MedicationCardProps {
  medication: MedicationItem;
  onEdit: () => void;
  onToggleStatus: () => void;
  onDelete: () => void;
}

export function MedicationCard({
  medication,
  onEdit,
  onToggleStatus,
  onDelete,
}: MedicationCardProps) {
  const isDiscontinued = medication.status !== "active";
  const schedulePills = getSchedulePills(medication.frequency);
  const startedDate = medication.started_at
    ? parseISO(medication.started_at)
    : null;
  const endedDate = medication.ended_at ? parseISO(medication.ended_at) : null;

  return (
    <Card
      className={cn(
        "flex h-full flex-col justify-between transition-colors hover:border-border-strong",
        getCategoryAccentClass(medication.category, isDiscontinued),
        isDiscontinued && "opacity-80"
      )}
    >
      <CardContent className="flex h-full flex-col justify-between gap-3.5 p-5">
        <div className="space-y-3">
          {/* Header: form icon, name, dosage, condition & status badge */}
          <div className="flex items-start justify-between gap-2.5">
            <div className="flex min-w-0 items-start gap-3">
              <div
                className={cn(
                  "flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-md)] border",
                  isDiscontinued
                    ? "border-border bg-surface-2 text-muted-foreground"
                    : "border-primary/20 bg-primary-soft text-primary"
                )}
              >
                <MedicationFormIcon
                  dosage={medication.dosage}
                  packagingInfo={medication.packaging_info}
                />
              </div>
              <div className="min-w-0">
                <h3 className="truncate text-base font-semibold leading-snug text-foreground">
                  {medication.name}
                </h3>
                <div className="mt-1 flex flex-wrap items-center gap-1.5">
                  <span className="font-mono text-xs font-medium text-muted-foreground">
                    {medication.dosage}
                  </span>
                  <Badge variant="outline" className="text-[11px] py-0">
                    {getConditionLabel(medication.category)}
                  </Badge>
                </div>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1">
              <Badge
                variant={isDiscontinued ? "neutral" : "success"}
                withDot
              >
                {isDiscontinued ? "Past" : "Active"}
              </Badge>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={`Actions for ${medication.name}`}
                    className="h-8 w-8 text-muted-foreground"
                  >
                    <MoreHorizontal className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="right">
                  <DropdownMenuItem onClick={onEdit}>
                    <Edit2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Edit medication
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={onToggleStatus}>
                    <Power className="h-3.5 w-3.5" aria-hidden="true" />
                    {isDiscontinued ? "Reactivate" : "Mark as past"}
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={onDelete}
                    className="text-danger focus:text-danger"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>

          {/* Active chemical composition */}
          {medication.generic_name && (
            <div className="flex items-center gap-1.5 rounded-[var(--radius-sm)] border border-info/20 bg-info-soft px-2.5 py-1.5 text-xs text-info">
              <FlaskConical className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">
                Formula: <strong className="font-medium">{medication.generic_name}</strong>
              </span>
            </div>
          )}

          {/* Frequency & schedule times as pills */}
          {schedulePills.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <Clock
                className="h-3.5 w-3.5 shrink-0 text-subtle-foreground"
                aria-hidden="true"
              />
              {schedulePills.map((pill, idx) => (
                <Badge
                  key={`${pill}-${idx}`}
                  variant={idx === 0 ? "default" : "neutral"}
                  className="text-[11px]"
                >
                  {pill}
                </Badge>
              ))}
            </div>
          )}

          {/* Manufacturer, packaging, doctor */}
          {(medication.manufacturer ||
            medication.packaging_info ||
            medication.prescribing_doctor) && (
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
              {medication.manufacturer && (
                <span className="inline-flex items-center gap-1">
                  <Building2
                    className="h-3 w-3 text-subtle-foreground"
                    aria-hidden="true"
                  />
                  {medication.manufacturer}
                </span>
              )}
              {medication.packaging_info && (
                <span className="inline-flex items-center gap-1">
                  <PackageCheck
                    className="h-3 w-3 text-subtle-foreground"
                    aria-hidden="true"
                  />
                  {medication.packaging_info}
                </span>
              )}
              {medication.prescribing_doctor && (
                <span className="inline-flex items-center gap-1">
                  <User
                    className="h-3 w-3 text-subtle-foreground"
                    aria-hidden="true"
                  />
                  {medication.prescribing_doctor}
                </span>
              )}
            </div>
          )}

          {/* Notes */}
          {medication.notes && (
            <p className="rounded-[var(--radius-sm)] border-l-2 border-l-border-strong bg-surface-2/70 px-2.5 py-1.5 text-xs leading-5 text-muted-foreground">
              {medication.notes}
            </p>
          )}
        </div>

        {/* Footer: Start / End dates + quick edit/delete */}
        <div className="flex items-center justify-between gap-2 border-t border-border/70 pt-3">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono text-[11px] text-subtle-foreground">
            <span>
              {startedDate && isValid(startedDate)
                ? `Started ${format(startedDate, "d MMM yyyy")}`
                : "Start date unknown"}
            </span>
            {endedDate && isValid(endedDate) && (
              <span>· Ended {format(endedDate, "d MMM yyyy")}</span>
            )}
          </div>

          <div className="flex items-center gap-1">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={`Edit ${medication.name}`}
              title="Edit medication"
              className="h-7 w-7 text-muted-foreground hover:text-primary"
              onClick={onEdit}
            >
              <Edit2 className="h-3.5 w-3.5" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={`Delete ${medication.name}`}
              title="Delete medication"
              className="h-7 w-7 text-muted-foreground hover:text-danger"
              onClick={onDelete}
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
