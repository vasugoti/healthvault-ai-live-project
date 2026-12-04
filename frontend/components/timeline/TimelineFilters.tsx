"use client";

import { Calendar, RotateCcw } from "lucide-react";
import { Button, Input, Label, Select } from "@/components/ui";
import { cn } from "@/lib/utils";
import type { DateRangePreset, TimelineEventCategory } from "./types";

interface CategoryChip {
  id: TimelineEventCategory;
  label: string;
}

const BASE_CHIPS: CategoryChip[] = [
  { id: "all", label: "All" },
  { id: "record", label: "Records" },
  { id: "metric", label: "Metrics" },
  { id: "medication", label: "Medications" },
  { id: "reminder", label: "Reminders" },
  { id: "ai", label: "AI notes" },
];

export interface TimelineFiltersProps {
  selectedCategory: TimelineEventCategory;
  onCategoryChange: (category: TimelineEventCategory) => void;
  categoryCounts: Record<TimelineEventCategory, number>;
  datePreset: DateRangePreset;
  onDatePresetChange: (preset: DateRangePreset) => void;
  customFrom: string;
  customTo: string;
  onCustomFromChange: (value: string) => void;
  onCustomToChange: (value: string) => void;
  hasActiveFilters: boolean;
  onResetFilters: () => void;
}

export function TimelineFilters({
  selectedCategory,
  onCategoryChange,
  categoryCounts,
  datePreset,
  onDatePresetChange,
  customFrom,
  customTo,
  onCustomFromChange,
  onCustomToChange,
  hasActiveFilters,
  onResetFilters,
}: TimelineFiltersProps) {
  const chips: CategoryChip[] =
    categoryCounts.account > 0
      ? [...BASE_CHIPS, { id: "account", label: "Account" }]
      : BASE_CHIPS;

  return (
    <section
      aria-label="Timeline filters"
      className="rounded-[var(--radius-lg)] border border-border bg-surface p-3.5 sm:p-4 shadow-sm space-y-3"
    >
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        {/* Event type filter chips */}
        <div
          role="group"
          aria-label="Filter by event type"
          className="flex flex-wrap items-center gap-1.5"
        >
          {chips.map((chip) => {
            const active = selectedCategory === chip.id;
            const count = categoryCounts[chip.id] ?? 0;

            return (
              <button
                key={chip.id}
                type="button"
                aria-pressed={active}
                onClick={() => onCategoryChange(chip.id)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  active
                    ? "border-primary/30 bg-primary-soft text-primary"
                    : "border-border bg-surface text-muted-foreground hover:bg-surface-2 hover:text-foreground"
                )}
              >
                <span>{chip.label}</span>
                <span
                  className={cn(
                    "font-mono text-[11px] leading-none",
                    active ? "text-primary/80" : "text-subtle-foreground"
                  )}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Date range selector */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground shrink-0">
            <Calendar className="h-3.5 w-3.5 text-subtle-foreground" aria-hidden="true" />
            <label htmlFor="timeline-date-range" className="sr-only sm:not-sr-only">
              Date range
            </label>
          </div>
          <div className="w-full sm:w-44">
            <Select
              id="timeline-date-range"
              aria-label="Date range"
              value={datePreset}
              onChange={(e) => onDatePresetChange(e.target.value as DateRangePreset)}
              className="h-8 text-xs"
            >
              <option value="all">All dates</option>
              <option value="7d">Last 7 days</option>
              <option value="30d">Last 30 days</option>
              <option value="90d">Last 90 days</option>
              <option value="this_year">This year</option>
              <option value="custom">Custom range</option>
            </Select>
          </div>

          {hasActiveFilters && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={onResetFilters}
              className="shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Reset</span>
            </Button>
          )}
        </div>
      </div>

      {/* Custom date range inputs */}
      {datePreset === "custom" && (
        <div className="grid grid-cols-1 gap-3 border-t border-border pt-3 sm:grid-cols-2">
          <div className="space-y-1">
            <Label htmlFor="timeline-date-from" className="text-xs text-muted-foreground">
              From date
            </Label>
            <Input
              id="timeline-date-from"
              type="date"
              value={customFrom}
              max={customTo || undefined}
              onChange={(e) => onCustomFromChange(e.target.value)}
              className="h-8 text-xs font-mono"
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="timeline-date-to" className="text-xs text-muted-foreground">
              To date
            </Label>
            <Input
              id="timeline-date-to"
              type="date"
              value={customTo}
              min={customFrom || undefined}
              onChange={(e) => onCustomToChange(e.target.value)}
              className="h-8 text-xs font-mono"
            />
          </div>
        </div>
      )}
    </section>
  );
}
