"use client";

import React from "react";
import Link from "next/link";
import { AlertTriangle, ArrowRight, Bell, Calendar, CheckCircle2, Plus } from "lucide-react";
import { format, isBefore, parseISO } from "date-fns";
import {
  Alert,
  AlertDescription,
  AnimatedList,
  Badge,
  Button,
  buttonVariants,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  EmptyState,
  Skeleton,
  Spinner,
} from "@/components/ui";
import { cn } from "@/lib/utils";

export interface DashboardReminderItem {
  id: string;
  title: string;
  category: string;
  reminder_type: string;
  frequency_value: number | null;
  frequency_unit: string | null;
  next_due_date: string;
  is_active: boolean;
  notes: string | null;
}

export function UpcomingRemindersCard({
  reminders,
  loading,
  error,
  completingId,
  onComplete,
  onRetry,
}: {
  reminders: DashboardReminderItem[];
  loading: boolean;
  error?: string | null;
  completingId: string | null;
  onComplete: (id: string) => void;
  onRetry: () => void;
}) {
  const displayReminders = reminders.slice(0, 4);

  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between gap-2 space-y-0">
        <CardTitle className="flex items-center gap-2 text-base">
          <Bell className="h-4 w-4 text-primary" aria-hidden="true" />
          <span>Upcoming reminders</span>
        </CardTitle>
        <Link
          href="/reminders"
          className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline no-underline"
        >
          <span>Manage</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </CardHeader>

      <CardContent>
        {error ? (
          <Alert variant="destructive">
            <AlertTriangle className="h-4 w-4" aria-hidden="true" />
            <AlertDescription className="flex w-full items-center justify-between gap-2">
              <span>{error}</span>
              <Button type="button" variant="secondary" size="sm" onClick={onRetry}>
                Retry
              </Button>
            </AlertDescription>
          </Alert>
        ) : loading ? (
          <div className="space-y-2.5">
            <Skeleton className="h-14 w-full" />
            <Skeleton className="h-14 w-full" />
            <Skeleton className="h-14 w-full" />
          </div>
        ) : displayReminders.length === 0 ? (
          <EmptyState
            size="sm"
            icon={<Calendar className="h-5 w-5" />}
            title="Nothing scheduled"
            description="Create reminders for upcoming tests, refills, or checkups."
            action={
              <Link
                href="/reminders"
                className={cn(
                  buttonVariants({ variant: "soft", size: "sm" }),
                  "no-underline"
                )}
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Add reminder</span>
              </Link>
            }
          />
        ) : (
          <AnimatedList delay={80} className="gap-2.5">
            {[...displayReminders].reverse().map((r) => {
              const due = parseISO(r.next_due_date);
              const isOverdue = isBefore(due, new Date());
              const isCompleting = completingId === r.id;

              return (
                <div
                  key={r.id}
                  className="flex items-center justify-between gap-3 rounded-[var(--radius-md)] border border-border bg-surface p-3"
                >
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="truncate text-sm font-medium text-foreground">
                      {r.title}
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
                      <span className="capitalize">
                        {r.category.replace(/_/g, " ")}
                      </span>
                      <span aria-hidden="true">·</span>
                      {isOverdue ? (
                        <Badge
                          variant="warning"
                          icon={<AlertTriangle className="h-3 w-3" />}
                        >
                          Overdue · {format(due, "d MMM")}
                        </Badge>
                      ) : (
                        <span className="font-mono tabular-nums">
                          Due {format(due, "d MMM")}
                        </span>
                      )}
                    </div>
                  </div>

                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    disabled={isCompleting}
                    onClick={() => onComplete(r.id)}
                    aria-label={`Mark ${r.title} as done`}
                  >
                    {isCompleting ? (
                      <Spinner size="sm" />
                    ) : (
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    <span>Done</span>
                  </Button>
                </div>
              );
            })}
          </AnimatedList>
        )}
      </CardContent>
    </Card>
  );
}
