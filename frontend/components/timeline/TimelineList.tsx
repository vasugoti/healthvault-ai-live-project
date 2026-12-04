"use client";

import Link from "next/link";
import { Activity, ArrowRight, ChevronDown, FileText } from "lucide-react";
import { format, formatDistanceToNow, isValid, parseISO } from "date-fns";
import { Badge, Button } from "@/components/ui";
import { cn } from "@/lib/utils";
import { getEventPresentation, type TimelineEvent } from "./types";

interface MonthGroup {
  key: string;
  label: string;
  items: TimelineEvent[];
}

function groupEventsByMonth(events: TimelineEvent[]): MonthGroup[] {
  const groups: MonthGroup[] = [];
  const groupIndexByKey = new Map<string, number>();

  for (const event of events) {
    const parsed = parseISO(event.occurred_at);
    const valid = isValid(parsed);
    const key = valid ? format(parsed, "yyyy-MM") : "unknown";
    const label = valid ? format(parsed, "MMMM yyyy") : "Unknown date";

    const existingIdx = groupIndexByKey.get(key);
    if (existingIdx !== undefined) {
      groups[existingIdx].items.push(event);
    } else {
      groupIndexByKey.set(key, groups.length);
      groups.push({ key, label, items: [event] });
    }
  }

  return groups;
}

export interface TimelineListProps {
  events: TimelineEvent[];
  hasMore: boolean;
  loadingMore: boolean;
  onLoadMore: () => void;
  totalLoaded: number;
  totalAvailable: number;
}

export function TimelineList({
  events,
  hasMore,
  loadingMore,
  onLoadMore,
  totalLoaded,
  totalAvailable,
}: TimelineListProps) {
  const monthGroups = groupEventsByMonth(events);

  return (
    <div className="space-y-6">
      {monthGroups.map((group) => (
        <section key={group.key} aria-labelledby={`month-${group.key}`}>
          {/* Sticky month header (below 64px AppLayout topbar) */}
          <div className="sticky top-16 z-20 -mx-1 flex items-center justify-between border-b border-border bg-background/95 px-1 py-2.5 backdrop-blur-sm">
            <h2
              id={`month-${group.key}`}
              className="text-xs font-semibold uppercase tracking-wider text-muted-foreground"
            >
              {group.label}
            </h2>
            <Badge variant="neutral" className="font-mono text-[11px]">
              {group.items.length} {group.items.length === 1 ? "event" : "events"}
            </Badge>
          </div>

          {/* Vertical timeline items */}
          <ol className="relative mt-4 space-y-4 list-none p-0 m-0">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-4 bottom-4 left-[17px] w-px bg-border"
            />

            {group.items.map((event) => {
              const presentation = getEventPresentation(event.event_type);
              const Icon = presentation.icon;
              const occurredDate = parseISO(event.occurred_at);
              const validDate = isValid(occurredDate);

              return (
                <li key={event.id} className="relative flex items-start gap-3.5 sm:gap-4">
                  {/* Colored icon node */}
                  <div
                    aria-hidden="true"
                    className={cn(
                      "relative z-10 mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 ring-4 ring-background",
                      presentation.nodeClassName
                    )}
                  >
                    <Icon className="h-4 w-4" />
                  </div>

                  {/* Event content card */}
                  <div className="min-w-0 flex-1 rounded-[var(--radius-lg)] border border-border bg-surface p-4 shadow-sm transition-colors hover:border-border-strong">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-sm font-semibold leading-5 text-foreground">
                            {event.title}
                          </h3>
                          <Badge variant={presentation.badgeVariant}>
                            {presentation.label}
                          </Badge>
                        </div>
                      </div>

                      {validDate && (
                        <time
                          dateTime={event.occurred_at}
                          title={format(occurredDate, "MMMM d, yyyy 'at' h:mm a")}
                          className="shrink-0 font-mono text-xs text-subtle-foreground"
                        >
                          {formatDistanceToNow(occurredDate, { addSuffix: true })}
                        </time>
                      )}
                    </div>

                    {event.description && (
                      <p className="mt-1.5 text-[13px] leading-5 text-muted-foreground">
                        {event.description}
                      </p>
                    )}

                    {/* Meta line + source links */}
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-border/60 pt-2.5">
                      <span className="font-mono text-xs text-subtle-foreground">
                        {validDate
                          ? format(occurredDate, "MMM d, yyyy · h:mm a")
                          : event.occurred_at}
                      </span>

                      {(event.document_id || event.metric_id) && (
                        <div className="flex flex-wrap items-center gap-2">
                          {event.document_id && (
                            <Link
                              href={`/records/${event.document_id}`}
                              className="inline-flex items-center gap-1 rounded-[var(--radius-sm)] border border-border bg-surface-2 px-2 py-1 text-xs font-medium text-foreground no-underline transition-colors hover:border-primary/30 hover:bg-primary-soft hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                              <FileText className="h-3 w-3" aria-hidden="true" />
                              <span>View report</span>
                              <ArrowRight className="h-3 w-3" aria-hidden="true" />
                            </Link>
                          )}
                          {event.metric_id && (
                            <Link
                              href={`/metrics/${event.metric_id}`}
                              className="inline-flex items-center gap-1 rounded-[var(--radius-sm)] border border-border bg-surface-2 px-2 py-1 text-xs font-medium text-foreground no-underline transition-colors hover:border-primary/30 hover:bg-primary-soft hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                              <Activity className="h-3 w-3" aria-hidden="true" />
                              <span>View metric</span>
                              <ArrowRight className="h-3 w-3" aria-hidden="true" />
                            </Link>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        </section>
      ))}

      {hasMore && (
        <div className="pt-2 space-y-2">
          <Button
            type="button"
            variant="secondary"
            onClick={onLoadMore}
            isLoading={loadingMore}
            className="w-full"
          >
            {!loadingMore && <ChevronDown className="h-4 w-4" aria-hidden="true" />}
            {loadingMore
              ? "Loading more events..."
              : `Load more events (${totalLoaded} of ${totalAvailable})`}
          </Button>
        </div>
      )}
    </div>
  );
}
