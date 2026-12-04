"use client";

import {
  format,
  formatDistanceToNow,
  isBefore,
  isToday,
  isValid,
  parseISO,
  startOfDay,
} from "date-fns";
import {
  AlertTriangle,
  Bell,
  Calendar,
  CheckCircle2,
  Edit2,
  MoreHorizontal,
  PauseCircle,
  PlayCircle,
  RefreshCw,
  Trash2,
} from "lucide-react";
import {
  Badge,
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  Switch,
} from "@/components/ui";
import { cn } from "@/lib/utils";
import {
  getReminderBadgeVariant,
  getReminderCategoryLabel,
  type ReminderItem,
} from "./types";

export interface ReminderRowProps {
  reminder: ReminderItem;
  onComplete: (reminder: ReminderItem) => void;
  onToggleActive: (reminder: ReminderItem) => void;
  onEdit: (reminder: ReminderItem) => void;
  onDelete: (reminder: ReminderItem) => void;
}

export function ReminderRow({
  reminder,
  onComplete,
  onToggleActive,
  onEdit,
  onDelete,
}: ReminderRowProps) {
  const due = parseISO(reminder.next_due_date);
  const validDue = isValid(due);
  const todayStart = startOfDay(new Date());
  const isOverdue =
    reminder.is_active && validDue && isBefore(due, todayStart);
  const isDueToday = reminder.is_active && validDue && isToday(due);

  const lastCompleted = reminder.last_completed_date
    ? parseISO(reminder.last_completed_date)
    : null;

  return (
    <div
      className={cn(
        "flex flex-col gap-3 rounded-[var(--radius-lg)] border border-border bg-surface p-4 shadow-sm transition-colors sm:flex-row sm:items-center sm:justify-between",
        isOverdue && "border-warning/40 border-l-4 border-l-warning bg-warning-soft/25",
        !reminder.is_active && "opacity-75"
      )}
    >
      {/* Left: Time/Date (mono) + Title + Meta */}
      <div className="flex min-w-0 flex-1 flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
        <div className="w-28 shrink-0 space-y-0.5">
          <div className="font-mono text-xs font-semibold text-foreground tabular-nums">
            {validDue ? format(due, "d MMM yyyy") : reminder.next_due_date}
          </div>
          <div
            className={cn(
              "font-mono text-[11px] tabular-nums",
              isOverdue
                ? "font-semibold text-warning"
                : isDueToday
                  ? "font-medium text-primary"
                  : "text-subtle-foreground"
            )}
          >
            {!reminder.is_active
              ? "Paused"
              : isOverdue && validDue
                ? `Overdue (${formatDistanceToNow(due)} ago)`
                : isDueToday
                  ? "Due today"
                  : validDue
                    ? `In ${formatDistanceToNow(due)}`
                    : ""}
          </div>
        </div>

        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-sm font-semibold leading-5 text-foreground">
              {reminder.title}
            </h3>

            <Badge variant={getReminderBadgeVariant(reminder.category)}>
              {getReminderCategoryLabel(reminder.category)}
            </Badge>

            {isOverdue && (
              <Badge
                variant="warning"
                icon={<AlertTriangle className="h-3 w-3" />}
              >
                Overdue
              </Badge>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              {reminder.reminder_type === "recurring" ? (
                <>
                  <RefreshCw
                    className="h-3 w-3 text-primary"
                    aria-hidden="true"
                  />
                  <span>
                    Repeats every {reminder.frequency_value}{" "}
                    {reminder.frequency_unit}
                  </span>
                </>
              ) : (
                <>
                  <Calendar
                    className="h-3 w-3 text-subtle-foreground"
                    aria-hidden="true"
                  />
                  <span>One-time</span>
                </>
              )}
            </span>

            <span className="inline-flex items-center gap-1.5">
              <Bell
                className="h-3 w-3 text-subtle-foreground"
                aria-hidden="true"
              />
              <span>
                {reminder.notify_before_days === 0
                  ? "Notify on due date"
                  : `Notify ${reminder.notify_before_days ?? 1} day${
                      (reminder.notify_before_days ?? 1) > 1 ? "s" : ""
                    } before`}
              </span>
            </span>

            {lastCompleted && isValid(lastCompleted) && (
              <span className="font-mono text-[11px] text-subtle-foreground">
                Last completed {format(lastCompleted, "d MMM yyyy")}
              </span>
            )}
          </div>

          {reminder.notes && (
            <p className="text-xs text-muted-foreground line-clamp-2">
              {reminder.notes}
            </p>
          )}
        </div>
      </div>

      {/* Right: Complete action + Enable Switch + DropdownMenu */}
      <div className="flex shrink-0 items-center justify-between gap-3 border-t border-border/60 pt-2.5 sm:justify-end sm:border-t-0 sm:pt-0">
        {reminder.is_active && (
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => onComplete(reminder)}
          >
            <CheckCircle2 className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
            Complete
          </Button>
        )}

        <label
          className="inline-flex cursor-pointer items-center"
          title={reminder.is_active ? "Pause reminder" : "Enable reminder"}
        >
          <Switch
            checked={reminder.is_active}
            onChange={() => onToggleActive(reminder)}
            aria-label={
              reminder.is_active
                ? `Disable ${reminder.title}`
                : `Enable ${reminder.title}`
            }
          />
        </label>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={`Actions for ${reminder.title}`}
              className="h-8 w-8 text-muted-foreground"
            >
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="right">
            <DropdownMenuItem onClick={() => onComplete(reminder)}>
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              Mark complete
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onEdit(reminder)}>
              <Edit2 className="h-3.5 w-3.5" aria-hidden="true" />
              Edit reminder
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onToggleActive(reminder)}>
              {reminder.is_active ? (
                <PauseCircle className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <PlayCircle className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              {reminder.is_active ? "Pause reminder" : "Resume reminder"}
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => onDelete(reminder)}
              className="text-danger focus:text-danger"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}
