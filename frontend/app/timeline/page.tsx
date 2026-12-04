"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  endOfDay,
  isValid,
  parseISO,
  startOfDay,
  startOfYear,
  subDays,
} from "date-fns";
import { AlertCircle, Clock, RefreshCw, Upload } from "lucide-react";
import AppLayout from "@/components/AppLayout";
import { TimelineFilters } from "@/components/timeline/TimelineFilters";
import { TimelineList } from "@/components/timeline/TimelineList";
import {
  getEventCategory,
  type DateRangePreset,
  type TimelineEvent,
  type TimelineEventCategory,
} from "@/components/timeline/types";
import {
  Alert,
  AlertDescription,
  AlertTitle,
  Button,
  EmptyState,
  PageHeader,
  Skeleton,
  buttonVariants,
} from "@/components/ui";
import { timelineApi } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";

const PAGE_SIZE = 20;

function matchesDateRange(
  occurredAt: string,
  preset: DateRangePreset,
  customFrom: string,
  customTo: string
): boolean {
  if (preset === "all") return true;

  const date = parseISO(occurredAt);
  if (!isValid(date)) return true;

  const now = new Date();
  if (preset === "7d") return date >= startOfDay(subDays(now, 7));
  if (preset === "30d") return date >= startOfDay(subDays(now, 30));
  if (preset === "90d") return date >= startOfDay(subDays(now, 90));
  if (preset === "this_year") return date >= startOfYear(now);

  if (preset === "custom") {
    if (customFrom) {
      const fromDate = parseISO(customFrom);
      if (isValid(fromDate) && date < startOfDay(fromDate)) return false;
    }
    if (customTo) {
      const toDate = parseISO(customTo);
      if (isValid(toDate) && date > endOfDay(toDate)) return false;
    }
  }

  return true;
}

export default function TimelinePage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  const [events, setEvents] = useState<TimelineEvent[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [selectedCategory, setSelectedCategory] =
    useState<TimelineEventCategory>("all");
  const [datePreset, setDatePreset] = useState<DateRangePreset>("all");
  const [customFrom, setCustomFrom] = useState("");
  const [customTo, setCustomTo] = useState("");

  useEffect(() => {
    if (!isLoading && !user) router.replace("/auth/login");
  }, [user, isLoading, router]);

  const loadEvents = useCallback(async (targetPage = 1) => {
    if (targetPage === 1) {
      setLoading(true);
    } else {
      setLoadingMore(true);
    }
    setError(null);

    try {
      const res = await timelineApi.get({ page: targetPage, page_size: PAGE_SIZE });
      const newEvents: TimelineEvent[] = res.data.items || [];
      setEvents((prev) =>
        targetPage === 1 ? newEvents : [...prev, ...newEvents]
      );
      setTotal(res.data.total || 0);
      setPage(targetPage);
    } catch {
      setError("We couldn't load your timeline right now. Please try again.");
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, []);

  useEffect(() => {
    if (user) {
      loadEvents(1);
    }
  }, [user, loadEvents]);

  const handleLoadMore = () => {
    if (loadingMore) return;
    loadEvents(page + 1);
  };

  const handleResetFilters = () => {
    setSelectedCategory("all");
    setDatePreset("all");
    setCustomFrom("");
    setCustomTo("");
  };

  const hasActiveFilters =
    selectedCategory !== "all" ||
    datePreset !== "all" ||
    Boolean(customFrom) ||
    Boolean(customTo);

  const dateFilteredEvents = useMemo(
    () =>
      events.filter((ev) =>
        matchesDateRange(ev.occurred_at, datePreset, customFrom, customTo)
      ),
    [events, datePreset, customFrom, customTo]
  );

  const categoryCounts = useMemo(() => {
    const counts: Record<TimelineEventCategory, number> = {
      all: dateFilteredEvents.length,
      record: 0,
      metric: 0,
      medication: 0,
      reminder: 0,
      ai: 0,
      account: 0,
    };
    for (const ev of dateFilteredEvents) {
      const cat = getEventCategory(ev.event_type);
      counts[cat] += 1;
    }
    return counts;
  }, [dateFilteredEvents]);

  const filteredEvents = useMemo(() => {
    if (selectedCategory === "all") return dateFilteredEvents;
    return dateFilteredEvents.filter(
      (ev) => getEventCategory(ev.event_type) === selectedCategory
    );
  }, [dateFilteredEvents, selectedCategory]);

  if (isLoading || !user) return null;

  const hasMore = events.length < total;

  return (
    <AppLayout>
      <div className="hv-reading-column space-y-5">
        <PageHeader
          title="Health Timeline"
          description="A chronological record of everything that has happened in your health vault."
          actions={
            <>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => loadEvents(1)}
                disabled={loading}
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
                  aria-hidden="true"
                />
                Refresh
              </Button>
              <Link
                href="/records"
                className={buttonVariants({ variant: "primary", size: "sm" })}
              >
                <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                Upload record
              </Link>
            </>
          }
        />

        {loading ? (
          <div className="space-y-5" aria-busy="true" aria-label="Loading timeline">
            <Skeleton className="h-14 w-full rounded-[var(--radius-lg)]" />
            <div className="space-y-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex items-start gap-4">
                  <Skeleton className="h-9 w-9 shrink-0 rounded-full" />
                  <div className="flex-1 rounded-[var(--radius-lg)] border border-border bg-surface p-4 space-y-2.5">
                    <div className="flex items-center justify-between gap-4">
                      <Skeleton className="h-4 w-52" />
                      <Skeleton className="h-3 w-20" />
                    </div>
                    <Skeleton className="h-3.5 w-4/5" />
                    <Skeleton className="h-3 w-36" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : error && events.length === 0 ? (
          <Alert variant="danger">
            <AlertCircle className="h-4 w-4" aria-hidden="true" />
            <AlertTitle>Unable to load timeline</AlertTitle>
            <AlertDescription className="space-y-3">
              <p>{error}</p>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => loadEvents(1)}
              >
                Try again
              </Button>
            </AlertDescription>
          </Alert>
        ) : events.length === 0 ? (
          <EmptyState
            size="lg"
            icon={<Clock className="h-5 w-5" />}
            title="No events yet"
            description="Your timeline will fill up as you upload reports and verify extracted values."
            action={
              <Link
                href="/records"
                className={buttonVariants({ variant: "primary" })}
              >
                <Upload className="h-4 w-4" aria-hidden="true" />
                Upload your first report
              </Link>
            }
          />
        ) : (
          <>
            <TimelineFilters
              selectedCategory={selectedCategory}
              onCategoryChange={setSelectedCategory}
              categoryCounts={categoryCounts}
              datePreset={datePreset}
              onDatePresetChange={setDatePreset}
              customFrom={customFrom}
              customTo={customTo}
              onCustomFromChange={setCustomFrom}
              onCustomToChange={setCustomTo}
              hasActiveFilters={hasActiveFilters}
              onResetFilters={handleResetFilters}
            />

            {error && (
              <Alert variant="danger">
                <AlertCircle className="h-4 w-4" aria-hidden="true" />
                <AlertTitle>Couldn&apos;t load older events</AlertTitle>
                <AlertDescription className="flex flex-wrap items-center gap-3">
                  <span>{error}</span>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={handleLoadMore}
                    isLoading={loadingMore}
                  >
                    Retry
                  </Button>
                </AlertDescription>
              </Alert>
            )}

            {filteredEvents.length === 0 ? (
              <EmptyState
                size="md"
                icon={<Clock className="h-5 w-5" />}
                title="No matching events"
                description={`No loaded events match your current filters (${events.length} of ${total} loaded).`}
                action={
                  <div className="flex flex-wrap items-center justify-center gap-2">
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      onClick={handleResetFilters}
                    >
                      Clear filters
                    </Button>
                    {hasMore && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={handleLoadMore}
                        isLoading={loadingMore}
                      >
                        Load older events
                      </Button>
                    )}
                  </div>
                }
              />
            ) : (
              <TimelineList
                events={filteredEvents}
                hasMore={hasMore}
                loadingMore={loadingMore}
                onLoadMore={handleLoadMore}
                totalLoaded={events.length}
                totalAvailable={total}
              />
            )}
          </>
        )}
      </div>
    </AppLayout>
  );
}
