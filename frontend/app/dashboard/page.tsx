"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Bell,
  Calendar,
  CheckCircle,
  Clock,
  FileText,
  MessageSquare,
  Pill,
  Plus,
  TrendingDown,
  TrendingUp,
  Minus,
  Upload,
} from "lucide-react";
import {
  LineChart,
  Line,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import { format, parseISO, isBefore, isToday } from "date-fns";
import { useAuth } from "@/lib/auth-context";
import { documentsApi, metricsApi, remindersApi, medicationsApi } from "@/lib/api";
import AppLayout from "@/components/AppLayout";
import AddMetricModal from "@/components/AddMetricModal";
import { HealthTrendsCard, type DashboardMetricItem } from "@/components/dashboard/HealthTrendsCard";
import {
  BlurFade,
  Button,
  buttonVariants,
  NumberTicker,
  Skeleton,
  StatCard,
} from "@/components/ui";
import { cn } from "@/lib/utils";

interface Document {
  id: string;
  original_filename: string;
  document_type: string | null;
  processing_status: string;
  report_date: string | null;
  extracted_values_count: number;
  verified_values_count: number;
  created_at: string;
}

interface Reminder {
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

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return "morning";
  if (h < 18) return "afternoon";
  return "evening";
}

export default function DashboardPage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const [metrics, setMetrics] = useState<DashboardMetricItem[]>([]);
  const [metricsTotal, setMetricsTotal] = useState(0);
  const [unverifiedCount, setUnverifiedCount] = useState(0);
  const [recentDocs, setRecentDocs] = useState<Document[]>([]);
  const [docsTotal, setDocsTotal] = useState(0);
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [medCount, setMedCount] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [completing, setCompleting] = useState<string | null>(null);

  useEffect(() => {
    if (!isLoading && !user) router.replace("/auth/login");
  }, [user, isLoading, router]);

  const loadDashboard = useCallback(async () => {
    try {
      const [metricsRes, unverifiedRes, docsRes, remindersRes, medsRes] =
        await Promise.allSettled([
          metricsApi.list({ page_size: 8 }),
          metricsApi.unverified(),
          documentsApi.list({ page_size: 5 }),
          remindersApi.list({ is_active: true }),
          medicationsApi.list({ category: undefined }),
        ]);

      if (metricsRes.status === "fulfilled") {
        const items = metricsRes.value.data.items || [];
        setMetrics(items);
        setMetricsTotal(metricsRes.value.data.total ?? items.length);
      }
      if (unverifiedRes.status === "fulfilled") {
        setUnverifiedCount(unverifiedRes.value.data.total || 0);
      }
      if (docsRes.status === "fulfilled") {
        const items = docsRes.value.data.items || [];
        setRecentDocs(items);
        setDocsTotal(docsRes.value.data.total ?? items.length);
      }
      if (remindersRes.status === "fulfilled") {
        const data = remindersRes.value.data;
        setReminders(Array.isArray(data) ? data : data?.items || []);
      }
      if (medsRes.status === "fulfilled") {
        const data = medsRes.value.data;
        setMedCount(
          Array.isArray(data)
            ? data.length
            : data?.items?.length ?? data?.total ?? 0
        );
      }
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

  const noData = !loading && metrics.length === 0 && recentDocs.length === 0;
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
  const firstName = user.full_name?.split(" ")[0] || "there";

  return (
    <AppLayout>
      <div className="mx-auto w-full max-w-[1280px] space-y-6 px-4 py-6 lg:px-6">
        {/* Greeting row */}
        <BlurFade duration={0.2} delay={0} yOffset={6} blur="4px" inView={false}>
          <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="space-y-1">
              <p className="text-xs font-medium text-subtle-foreground m-0">
                {format(new Date(), "d MMM yyyy")}
              </p>
              <h1 className="text-[30px] font-semibold leading-9 tracking-[-0.01em] text-foreground m-0">
                Good {getGreeting()}, {firstName}
              </h1>
              <p className="text-sm text-muted-foreground m-0">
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
                      className="text-foreground tracking-tight"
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
                      className="text-foreground tracking-tight"
                    />
                  )
                }
                footnote="Values across all reports"
              />
            </Link>

            {medCount !== null && (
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
                        value={medCount}
                        className="text-foreground tracking-tight"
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
                      className="text-foreground tracking-tight"
                    />
                  )
                }
                footnote={`${reminders.length} active total`}
              />
            </Link>
          </section>
        </BlurFade>

        {/* Main 12-column grid (mobile order: Needs attention -> Trends -> Meds -> Reminders -> Records) */}
        <BlurFade duration={0.2} delay={0.1} yOffset={6} blur="4px" inView={false}>
          <div className="flex flex-col gap-6 lg:grid lg:grid-cols-12 lg:items-start">
            {/* Left 8 cols on desktop; contents on mobile so child order-* applies */}
            <div className="contents lg:col-span-8 lg:flex lg:flex-col lg:gap-6">
              {/* Health trends */}
              <div className="order-2 lg:order-none">
                <HealthTrendsCard metrics={metrics} loading={loading} />
              </div>

              {/* Existing widgets preserved for Task 7 replacement */}
              <div className="order-5 lg:order-none space-y-6">
                {noData && (
                  <div className="card">
                    <div className="empty-state">
                      <div className="empty-state-icon">
                        <Activity size={26} />
                      </div>
                      <div className="empty-state-title">Upload your first report</div>
                      <p className="empty-state-desc">
                        Add a lab report, blood panel, or any medical document to start building your health history.
                      </p>
                      <Link href="/records" className="btn btn-primary btn-lg">
                        <Upload size={16} /> Upload your first report
                      </Link>
                    </div>
                  </div>
                )}

                {metrics.length > 0 && (
                  <section>
                    <div className="section-header">
                      <h2 className="section-title">Tracked metrics</h2>
                      <Link href="/metrics" className="link-arrow">
                        View all <ArrowRight size={13} />
                      </Link>
                    </div>
                    <div className="grid-auto">
                      {metrics.map((m) => (
                        <LegacyMetricCard key={m.id} metric={m} />
                      ))}
                    </div>
                  </section>
                )}

                {recentDocs.length > 0 && (
                  <section>
                    <div className="section-header">
                      <h2 className="section-title">Recent activity</h2>
                      <Link href="/records" className="link-arrow">
                        All records <ArrowRight size={13} />
                      </Link>
                    </div>
                    <div className="card" style={{ overflow: "hidden" }}>
                      {recentDocs.map((doc) => (
                        <Link
                          key={doc.id}
                          href={`/records/${doc.id}`}
                          className="list-row"
                        >
                          <span
                            className="icon-tile"
                            style={{ width: 36, height: 36, borderRadius: 10 }}
                          >
                            <FileText size={16} />
                          </span>
                          <div style={{ flex: 1, overflow: "hidden" }}>
                            <div
                              style={{
                                fontSize: "0.875rem",
                                fontWeight: 600,
                                color: "var(--text-primary)",
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                                whiteSpace: "nowrap",
                              }}
                            >
                              {doc.original_filename}
                            </div>
                            <div
                              style={{
                                fontSize: "0.75rem",
                                color: "var(--text-muted)",
                              }}
                            >
                              {doc.document_type || "Processing"} ·{" "}
                              {doc.report_date
                                ? format(new Date(doc.report_date), "MMM d, yyyy")
                                : format(new Date(doc.created_at), "MMM d, yyyy")}
                            </div>
                          </div>
                          <div
                            style={{
                              display: "flex",
                              flexDirection: "column",
                              alignItems: "flex-end",
                              gap: "0.25rem",
                            }}
                          >
                            <StatusBadge status={doc.processing_status} />
                            {doc.extracted_values_count > 0 && (
                              <span
                                style={{
                                  fontSize: "0.7rem",
                                  color: "var(--text-muted)",
                                }}
                              >
                                {doc.verified_values_count}/
                                {doc.extracted_values_count} verified
                              </span>
                            )}
                          </div>
                        </Link>
                      ))}
                    </div>
                  </section>
                )}
              </div>
            </div>

            {/* Right 4 cols on desktop; contents on mobile so child order-* applies */}
            <div className="contents lg:col-span-4 lg:flex lg:flex-col lg:gap-6">
              {/* Unverified / Needs attention (mobile order-1) */}
              {unverifiedCount > 0 && (
                <div className="order-1 lg:order-none">
                  <Link
                    href="/records"
                    className="alert alert-warning card-hover"
                    style={{
                      textDecoration: "none",
                      alignItems: "center",
                      justifyContent: "space-between",
                    }}
                  >
                    <span
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "0.625rem",
                        fontWeight: 500,
                      }}
                    >
                      <AlertTriangle
                        size={16}
                        color="var(--color-unverified-icon)"
                      />
                      {unverifiedCount} metric{unverifiedCount > 1 ? "s" : ""} need
                      {unverifiedCount === 1 ? "s" : ""} your verification
                    </span>
                    <span
                      style={{
                        fontSize: "0.8rem",
                        fontWeight: 600,
                        display: "flex",
                        alignItems: "center",
                        gap: "0.25rem",
                      }}
                    >
                      Review now <ArrowRight size={14} />
                    </span>
                  </Link>
                </div>
              )}

              {/* Quick actions / Medications slot (mobile order-3) */}
              <div className="order-3 lg:order-none space-y-3">
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1">
                  <Link href="/medications" className="quick-action">
                    <span className="icon-tile navy">
                      <Pill size={17} />
                    </span>
                    <span>
                      Medications<small>Manage your cabinet</small>
                    </span>
                  </Link>
                  <Link href="/assistant" className="quick-action">
                    <span className="icon-tile">
                      <MessageSquare size={17} />
                    </span>
                    <span>
                      Ask the assistant<small>Answers from your data</small>
                    </span>
                  </Link>
                </div>
              </div>

              {/* Upcoming reminders (mobile order-4) */}
              <div className="order-4 lg:order-none">
                <div
                  className="card"
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    overflow: "hidden",
                  }}
                >
                  <div className="card-header">
                    <h2 className="section-title">
                      <Bell size={16} color="var(--primary)" /> Upcoming reminders
                    </h2>
                    <Link href="/reminders" className="link-arrow">
                      Manage <ArrowRight size={13} />
                    </Link>
                  </div>
                  {sortedReminders.length === 0 ? (
                    <div
                      className="empty-state"
                      style={{ padding: "2rem 1.25rem" }}
                    >
                      <div
                        className="empty-state-icon"
                        style={{ width: 48, height: 48 }}
                      >
                        <Calendar size={20} />
                      </div>
                      <div
                        className="empty-state-title"
                        style={{ fontSize: "0.95rem" }}
                      >
                        Nothing scheduled
                      </div>
                      <Link href="/reminders" className="btn btn-soft btn-sm">
                        <Plus size={13} /> Add reminder
                      </Link>
                    </div>
                  ) : (
                    <div>
                      {sortedReminders.slice(0, 4).map((r) => {
                        const due = parseISO(r.next_due_date);
                        const isOverdue = isBefore(due, new Date());
                        return (
                          <div key={r.id} className="list-row">
                            <span
                              className={`icon-tile ${isOverdue ? "danger" : ""}`}
                              style={{
                                width: 34,
                                height: 34,
                                borderRadius: 10,
                              }}
                            >
                              <Calendar size={15} />
                            </span>
                            <div style={{ flex: 1, minWidth: 0 }}>
                              <div
                                style={{
                                  fontSize: "0.875rem",
                                  fontWeight: 600,
                                  color: "var(--text-primary)",
                                  overflow: "hidden",
                                  textOverflow: "ellipsis",
                                  whiteSpace: "nowrap",
                                }}
                              >
                                {r.title}
                              </div>
                              <div
                                style={{
                                  fontSize: "0.75rem",
                                  color: "var(--text-secondary)",
                                  display: "flex",
                                  alignItems: "center",
                                  gap: "0.375rem",
                                }}
                              >
                                <span style={{ textTransform: "capitalize" }}>
                                  {r.category.replace(/_/g, " ")}
                                </span>
                                <span>·</span>
                                <span
                                  style={{
                                    color: isOverdue
                                      ? "var(--color-error-text)"
                                      : undefined,
                                    fontWeight: isOverdue ? 600 : 400,
                                  }}
                                >
                                  {isOverdue ? "Overdue · " : "Due "}
                                  {format(due, "MMM d")}
                                </span>
                              </div>
                            </div>
                            <button
                              className={`btn btn-soft btn-sm ${completing === r.id ? "is-loading" : ""}`}
                              onClick={() => handleCompleteReminder(r.id)}
                              disabled={completing === r.id}
                              title="Mark done"
                            >
                              <CheckCircle size={13} /> Done
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </BlurFade>

        {/* Modal for manual entry */}
        <AddMetricModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSuccess={loadDashboard}
        />
      </div>
    </AppLayout>
  );
}

function LegacyMetricCard({ metric }: { metric: DashboardMetricItem }) {
  const [series, setSeries] = useState<{ date: string; value: number }[]>([]);

  useEffect(() => {
    metricsApi
      .series(metric.id)
      .then((res) => {
        const measurements = res.data.measurements || [];
        setSeries(
          measurements.slice(-8).map((m: DashboardMetricItem) => ({
            date: m.measured_at || "",
            value: m.value,
          }))
        );
      })
      .catch(() => {});
  }, [metric.id]);

  const trend =
    series.length >= 2
      ? series[series.length - 1].value - series[series.length - 2].value
      : 0;

  return (
    <Link href={`/metrics/${metric.id}`} style={{ textDecoration: "none" }}>
      <div className="card-metric">
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            marginBottom: "0.75rem",
            gap: "0.5rem",
          }}
        >
          <div style={{ minWidth: 0 }}>
            <div
              style={{
                fontSize: "0.8125rem",
                fontWeight: 600,
                color: "var(--text-primary)",
                marginBottom: "0.125rem",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {metric.metric_name}
            </div>
            <div
              style={{
                fontSize: "0.7rem",
                color: "var(--text-muted)",
                textTransform: "capitalize",
              }}
            >
              {metric.metric_category}
            </div>
          </div>
          {metric.verification_status === "unverified" && (
            <span className="badge badge-unverified">
              <AlertTriangle size={10} /> Unverified
            </span>
          )}
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "flex-end",
            gap: "0.5rem",
            marginBottom: "0.75rem",
          }}
        >
          <span
            className="data-value"
            style={{
              fontSize: "1.625rem",
              fontWeight: 600,
              color: "var(--text-primary)",
              lineHeight: 1,
              letterSpacing: "-0.02em",
            }}
          >
            {metric.value}
          </span>
          <span
            style={{
              fontSize: "0.8rem",
              color: "var(--text-muted)",
              paddingBottom: "2px",
            }}
          >
            {metric.unit}
          </span>
          {series.length >= 2 && (
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "2px",
                fontSize: "0.7rem",
                fontWeight: 600,
                marginBottom: "1px",
                padding: "0.1rem 0.4rem",
                borderRadius: 999,
                background:
                  trend > 0
                    ? "var(--color-success-bg)"
                    : trend < 0
                      ? "var(--color-error-bg)"
                      : "var(--color-neutral-100)",
                color:
                  trend > 0
                    ? "var(--color-success-text)"
                    : trend < 0
                      ? "var(--color-error-text)"
                      : "var(--text-muted)",
              }}
            >
              {trend > 0 ? (
                <TrendingUp size={11} />
              ) : trend < 0 ? (
                <TrendingDown size={11} />
              ) : (
                <Minus size={11} />
              )}
              {Math.abs(trend).toFixed(1)}
            </span>
          )}
        </div>

        {series.length > 1 && (
          <div style={{ height: "44px" }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={series}>
                <Line
                  type="monotone"
                  dataKey="value"
                  stroke="#2168D5"
                  strokeWidth={2.25}
                  dot={false}
                  animationDuration={600}
                />
                <Tooltip
                  contentStyle={{
                    fontSize: "0.75rem",
                    padding: "4px 10px",
                    borderRadius: 10,
                    border: "1px solid #E5EBF3",
                    background: "#fff",
                  }}
                  formatter={(v) => [`${v ?? ""} ${metric.unit}`, metric.metric_name]}
                  labelFormatter={() => ""}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}

        {metric.measured_at && (
          <div
            style={{
              marginTop: "0.5rem",
              fontSize: "0.7rem",
              color: "var(--text-muted)",
              display: "flex",
              alignItems: "center",
              gap: 4,
            }}
          >
            <Clock size={11} /> {format(new Date(metric.measured_at), "MMM d, yyyy")}
          </div>
        )}
      </div>
    </Link>
  );
}

function StatusBadge({ status }: { status: string }) {
  if (status === "ready") {
    return (
      <span className="badge badge-verified">
        <CheckCircle size={10} />
        Ready
      </span>
    );
  }
  if (status === "failed") {
    return (
      <span className="badge badge-error">
        <AlertTriangle size={10} />
        Failed
      </span>
    );
  }
  return (
    <span className="badge badge-neutral">
      <Clock size={10} />
      {status}
    </span>
  );
}
