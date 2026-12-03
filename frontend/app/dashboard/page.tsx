"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Activity, Bell, FileText, Pill, Plus, Upload } from "lucide-react";
import { format, parseISO, isBefore, isToday } from "date-fns";
import { useAuth } from "@/lib/auth-context";
import { documentsApi, metricsApi, remindersApi, medicationsApi } from "@/lib/api";
import AppLayout from "@/components/AppLayout";
import AddMetricModal from "@/components/AddMetricModal";
import {
  HealthTrendsCard,
  type DashboardMetricItem,
} from "@/components/dashboard/HealthTrendsCard";
import { NeedsAttentionCard } from "@/components/dashboard/NeedsAttentionCard";
import {
  TodaysMedicationsCard,
  type DashboardMedicationItem,
} from "@/components/dashboard/TodaysMedicationsCard";
import {
  UpcomingRemindersCard,
  type DashboardReminderItem,
} from "@/components/dashboard/UpcomingRemindersCard";
import { AiInsightCard } from "@/components/dashboard/AiInsightCard";
import {
  RecentRecordsCard,
  type DashboardDocumentItem,
} from "@/components/dashboard/RecentRecordsCard";
import {
  BlurFade,
  Button,
  buttonVariants,
  NumberTicker,
  Skeleton,
  StatCard,
} from "@/components/ui";
import { cn } from "@/lib/utils";

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return "morning";
  if (h < 18) return "afternoon";
  return "evening";
}

interface WidgetErrors {
  metrics?: string | null;
  docs?: string | null;
  reminders?: string | null;
  medications?: string | null;
}

export default function DashboardPage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  const [metrics, setMetrics] = useState<DashboardMetricItem[]>([]);
  const [metricsTotal, setMetricsTotal] = useState(0);
  const [unverifiedCount, setUnverifiedCount] = useState(0);
  const [recentDocs, setRecentDocs] = useState<DashboardDocumentItem[]>([]);
  const [docsTotal, setDocsTotal] = useState(0);
  const [reminders, setReminders] = useState<DashboardReminderItem[]>([]);
  const [medications, setMedications] = useState<DashboardMedicationItem[]>([]);
  const [medsAvailable, setMedsAvailable] = useState(false);
  const [errors, setErrors] = useState<WidgetErrors>({});
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [completing, setCompleting] = useState<string | null>(null);

  useEffect(() => {
    if (!isLoading && !user) router.replace("/auth/login");
  }, [user, isLoading, router]);

  const loadDashboard = useCallback(async () => {
    setErrors({});
    try {
      const [metricsRes, unverifiedRes, docsRes, remindersRes, medsRes] =
        await Promise.allSettled([
          metricsApi.list({ page_size: 8 }),
          metricsApi.unverified(),
          documentsApi.list({ page_size: 5 }),
          remindersApi.list({ is_active: true }),
          medicationsApi.list({ category: undefined }),
        ]);

      const nextErrors: WidgetErrors = {};

      if (metricsRes.status === "fulfilled") {
        const items = metricsRes.value.data.items || [];
        setMetrics(items);
        setMetricsTotal(metricsRes.value.data.total ?? items.length);
      } else {
        nextErrors.metrics = "Unable to load health metrics.";
      }

      if (unverifiedRes.status === "fulfilled") {
        setUnverifiedCount(unverifiedRes.value.data.total || 0);
      }

      if (docsRes.status === "fulfilled") {
        const items = docsRes.value.data.items || [];
        setRecentDocs(items);
        setDocsTotal(docsRes.value.data.total ?? items.length);
      } else {
        nextErrors.docs = "Unable to load recent records.";
      }

      if (remindersRes.status === "fulfilled") {
        const data = remindersRes.value.data;
        setReminders(Array.isArray(data) ? data : data?.items || []);
      } else {
        nextErrors.reminders = "Unable to load reminders.";
      }

      if (medsRes.status === "fulfilled") {
        const data = medsRes.value.data;
        const list = Array.isArray(data) ? data : data?.items || [];
        setMedications(list);
        setMedsAvailable(true);
      } else {
        nextErrors.medications = "Unable to load medications.";
      }

      setErrors(nextErrors);
    } catch (e) {
      console.error("Dashboard load error:", e);
    } finally {
      setLoading(false);
    }
  }, []);

  const handleCompleteReminder = async (id: string) => {
    setCompleting(id);
    try {
      await remindersApi.complete(id);
      await loadDashboard();
    } catch (err) {
      console.error(err);
    } finally {
      setCompleting(null);
    }
  };

  useEffect(() => {
    if (user) loadDashboard();
  }, [user, loadDashboard]);

  if (isLoading || !user) return null;

  const sortedReminders = [...reminders].sort(
    (a, b) =>
      new Date(a.next_due_date).getTime() - new Date(b.next_due_date).getTime()
  );
  const dueTodayOrOverdueCount = reminders.filter((r) => {
    const due = parseISO(r.next_due_date);
    return isToday(due) || isBefore(due, new Date());
  }).length;
  const overdueCount = reminders.filter((r) =>
    isBefore(parseISO(r.next_due_date), new Date())
  ).length;
  const activeMedCount = medications.filter(
    (m) => !m.status || m.status.toLowerCase() === "active"
  ).length;
  const firstName = user.full_name?.split(" ")[0] || "there";

  return (
    <AppLayout>
      <div className="mx-auto w-full max-w-[1280px] space-y-6 px-4 py-6 lg:px-6">
        {/* Greeting row */}
        <BlurFade duration={0.2} delay={0} yOffset={6} blur="4px" inView={false}>
          <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="space-y-1">
              <p className="m-0 text-xs font-medium text-subtle-foreground">
                {format(new Date(), "d MMM yyyy")}
              </p>
              <h1 className="m-0 text-[30px] font-semibold leading-9 tracking-[-0.01em] text-foreground">
                Good {getGreeting()}, {firstName}
              </h1>
              <p className="m-0 text-sm text-muted-foreground">
                {loading
                  ? "Loading your health overview…"
                  : unverifiedCount > 0
                    ? `${unverifiedCount} extracted value${unverifiedCount > 1 ? "s" : ""} waiting for verification.`
                    : "Your health records are up to date."}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                variant="secondary"
                size="md"
                onClick={() => setIsModalOpen(true)}
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Log metric</span>
              </Button>
              <Link
                href="/records"
                id="dashboard-upload-cta"
                className={cn(
                  buttonVariants({ variant: "primary", size: "md" }),
                  "no-underline"
                )}
              >
                <Upload className="h-4 w-4" aria-hidden="true" />
                <span>Upload report</span>
              </Link>
            </div>
          </header>
        </BlurFade>

        {/* KPI Row */}
        <BlurFade duration={0.2} delay={0.05} yOffset={6} blur="4px" inView={false}>
          <section
            aria-label="Key health statistics"
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
          >
            <Link href="/records" className="no-underline">
              <StatCard
                variant="interactive"
                label="Total records"
                icon={<FileText className="h-4 w-4" />}
                value={
                  loading ? (
                    <Skeleton className="h-8 w-16" />
                  ) : (
                    <NumberTicker
                      value={docsTotal}
                      className="tracking-tight text-foreground"
                    />
                  )
                }
                footnote={
                  unverifiedCount > 0
                    ? `${unverifiedCount} needing verification`
                    : "Uploaded reports & scans"
                }
              />
            </Link>

            <Link href="/metrics" className="no-underline">
              <StatCard
                variant="interactive"
                label="Metrics tracked"
                icon={<Activity className="h-4 w-4" />}
                value={
                  loading ? (
                    <Skeleton className="h-8 w-16" />
                  ) : (
                    <NumberTicker
                      value={metricsTotal}
                      className="tracking-tight text-foreground"
                    />
                  )
                }
                footnote="Values across all reports"
              />
            </Link>

            {(loading || medsAvailable) && (
              <Link href="/medications" className="no-underline">
                <StatCard
                  variant="interactive"
                  label="Active medications"
                  icon={<Pill className="h-4 w-4" />}
                  value={
                    loading ? (
                      <Skeleton className="h-8 w-16" />
                    ) : (
                      <NumberTicker
                        value={activeMedCount}
                        className="tracking-tight text-foreground"
                      />
                    )
                  }
                  footnote="Currently on file"
                />
              </Link>
            )}

            <Link href="/reminders" className="no-underline">
              <StatCard
                variant="interactive"
                label="Reminders due today"
                icon={<Bell className="h-4 w-4" />}
                delta={overdueCount > 0 ? `${overdueCount} overdue` : undefined}
                deltaTone={overdueCount > 0 ? "danger" : "neutral"}
                value={
                  loading ? (
                    <Skeleton className="h-8 w-16" />
                  ) : (
                    <NumberTicker
                      value={dueTodayOrOverdueCount}
                      className="tracking-tight text-foreground"
                    />
                  )
                }
                footnote={`${reminders.length} active total`}
              />
            </Link>
          </section>
        </BlurFade>

        {/* Main 12-column grid (mobile order: Needs attention -> Trends -> Medications -> Reminders -> Records) */}
        <BlurFade duration={0.2} delay={0.1} yOffset={6} blur="4px" inView={false}>
          <div className="flex flex-col gap-6 lg:grid lg:grid-cols-12 lg:items-start">
            {/* Left 8 cols */}
            <div className="contents lg:col-span-8 lg:flex lg:flex-col lg:gap-6">
              <div className="order-2 lg:order-none">
                <HealthTrendsCard
                  metrics={metrics}
                  loading={loading}
                  error={errors.metrics}
                  onRetry={loadDashboard}
                />
              </div>

              <div className="order-5 lg:order-none">
                <RecentRecordsCard
                  records={recentDocs}
                  loading={loading}
                  error={errors.docs}
                  onRetry={loadDashboard}
                />
              </div>
            </div>

            {/* Right 4 cols */}
            <div className="contents lg:col-span-4 lg:flex lg:flex-col lg:gap-6">
              <div className="order-1 lg:order-none">
                <NeedsAttentionCard
                  metrics={metrics}
                  unverifiedCount={unverifiedCount}
                  loading={loading}
                  error={errors.metrics}
                  onRetry={loadDashboard}
                />
              </div>

              <div className="order-3 lg:order-none">
                <TodaysMedicationsCard
                  medications={medications}
                  loading={loading}
                  error={errors.medications}
                  onRetry={loadDashboard}
                />
              </div>

              <div className="order-4 lg:order-none">
                <UpcomingRemindersCard
                  reminders={sortedReminders}
                  loading={loading}
                  error={errors.reminders}
                  completingId={completing}
                  onComplete={handleCompleteReminder}
                  onRetry={loadDashboard}
                />
              </div>

              <div className="order-6 lg:order-none">
                <AiInsightCard
                  metricsTotal={metricsTotal}
                  docsTotal={docsTotal}
                  unverifiedCount={unverifiedCount}
                />
              </div>
            </div>
          </div>
        </BlurFade>

        <AddMetricModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSuccess={loadDashboard}
        />
      </div>
    </AppLayout>
  );
}
