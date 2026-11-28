"use client";
import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import AppLayout from "@/components/AppLayout";
import { documentsApi, metricsApi, remindersApi, medicationsApi } from "@/lib/api";
import Link from "next/link";
import {
  TrendingUp, TrendingDown, Minus, Upload, AlertTriangle,
  FileText, CheckCircle, Clock, ArrowRight, Activity, Bell, Calendar,
  Plus, Pill, MessageSquare, ShieldCheck,
} from "lucide-react";
import {
  LineChart, Line, ResponsiveContainer, Tooltip,
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
} from "recharts";
import { format, parseISO, isBefore } from "date-fns";

import AddMetricModal from "@/components/AddMetricModal";

interface Metric {
  id: string; metric_name: string; metric_category: string;
  value: number; unit: string; measured_at: string | null;
  verification_status: string; document_id: string;
}
interface Document {
  id: string; original_filename: string; document_type: string | null;
  processing_status: string; report_date: string | null;
  extracted_values_count: number; verified_values_count: number; created_at: string;
}
interface Reminder {
  id: string; title: string; category: string; reminder_type: string;
  frequency_value: number | null; frequency_unit: string | null;
  next_due_date: string; is_active: boolean; notes: string | null;
}

export default function DashboardPage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const [metrics, setMetrics] = useState<Metric[]>([]);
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
      const [metricsRes, unverifiedRes, docsRes, remindersRes, medsRes] = await Promise.allSettled([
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
        setReminders(Array.isArray(data) ? data : (data?.items || []));
      }
      if (medsRes.status === "fulfilled") {
        const data = medsRes.value.data;
        setMedCount(Array.isArray(data) ? data.length : (data?.items?.length ?? data?.total ?? 0));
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
    (a, b) => new Date(a.next_due_date).getTime() - new Date(b.next_due_date).getTime()
  );
  const overdueCount = reminders.filter((r) => isBefore(parseISO(r.next_due_date), new Date())).length;
  const firstName = user.full_name?.split(" ")[0] || "there";

  return (
    <AppLayout>
      <div className="page">
        {/* Welcome */}
        <section className="welcome">
          <div>
            <p style={{ marginBottom: "0.375rem", fontSize: "0.8rem", fontWeight: 600, letterSpacing: "0.03em", color: "#CFE3F4" }}>
              {format(new Date(), "EEEE, MMMM d, yyyy")}
            </p>
            <h1>Good {getGreeting()}, {firstName}</h1>
            <p>
              {loading
                ? "Loading your health overview…"
                : unverifiedCount > 0
                  ? `You have ${unverifiedCount} extracted value${unverifiedCount > 1 ? "s" : ""} waiting for your review.`
                  : "Your health records are up to date."}
            </p>
          </div>
          <div style={{ display: "flex", gap: "0.625rem", flexWrap: "wrap" }}>
            <button className="btn btn-secondary" onClick={() => setIsModalOpen(true)}>
              <Plus size={15} /> Add Record
            </button>
            <Link href="/records" className="btn btn-primary" id="dashboard-upload-cta">
              <Upload size={15} /> Upload Report
            </Link>
          </div>
        </section>

        {/* KPI stats */}
        <section className="grid-stats stagger" style={{ marginBottom: "1.5rem" }}>
          <StatCard
            href="/records" label="Health records" icon={<FileText size={18} />}
            value={loading ? null : docsTotal}
            foot="Uploaded reports & documents"
          />
          <StatCard
            href="/metrics" label="Tracked metrics" icon={<Activity size={18} />} tone="success"
            value={loading ? null : metricsTotal}
            foot="Values across all reports"
          />
          <StatCard
            href="/records" label="Needs verification" icon={<AlertTriangle size={18} />} tone="warning"
            value={loading ? null : unverifiedCount}
            foot={unverifiedCount > 0 ? "Review extracted values" : "Everything verified"}
          />
          <StatCard
            href="/reminders" label="Active reminders" icon={<Bell size={18} />} tone={overdueCount > 0 ? "danger" : "navy"}
            value={loading ? null : reminders.length}
            foot={overdueCount > 0 ? `${overdueCount} overdue` : medCount !== null ? `${medCount} medication${medCount === 1 ? "" : "s"} on file` : "All on schedule"}
          />
        </section>

        {/* Unverified banner */}
        {unverifiedCount > 0 && (
          <Link href="/records" className="alert alert-warning card-hover" style={{ textDecoration: "none", marginBottom: "1.5rem", alignItems: "center", justifyContent: "space-between" }}>
            <span style={{ display: "flex", alignItems: "center", gap: "0.625rem", fontWeight: 500 }}>
              <AlertTriangle size={16} color="var(--color-unverified-icon)" />
              {unverifiedCount} metric{unverifiedCount > 1 ? "s" : ""} need{unverifiedCount === 1 ? "s" : ""} your verification
            </span>
            <span style={{ fontSize: "0.8rem", fontWeight: 600, display: "flex", alignItems: "center", gap: "0.25rem" }}>
              Review now <ArrowRight size={14} />
            </span>
          </Link>
        )}

        {/* Quick actions */}
        <section style={{ marginBottom: "2rem" }}>
          <div className="quick-actions">
            <Link href="/records" className="quick-action">
              <span className="icon-tile"><Upload size={17} /></span>
              <span>Upload report<small>PDF, image or scan</small></span>
            </Link>
            <button className="quick-action" onClick={() => setIsModalOpen(true)}>
              <span className="icon-tile success"><Plus size={17} /></span>
              <span>Log a metric<small>Add a value manually</small></span>
            </button>
            <Link href="/medications" className="quick-action">
              <span className="icon-tile navy"><Pill size={17} /></span>
              <span>Medications<small>Manage your cabinet</small></span>
            </Link>
            <Link href="/assistant" className="quick-action">
              <span className="icon-tile"><MessageSquare size={17} /></span>
              <span>Ask the assistant<small>Answers from your data</small></span>
            </Link>
          </div>
        </section>

        {/* Loading skeleton */}
        {loading && (
          <div className="grid-auto" style={{ marginBottom: "2rem" }}>
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="card" style={{ padding: "1.25rem" }}>
                <div className="skeleton" style={{ height: 12, width: "50%", marginBottom: 14 }} />
                <div className="skeleton" style={{ height: 28, width: "40%", marginBottom: 16 }} />
                <div className="skeleton" style={{ height: 44, width: "100%" }} />
              </div>
            ))}
          </div>
        )}

        {/* Empty state */}
        {noData && (
          <div className="card animate-slide-up" style={{ marginBottom: "2rem" }}>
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

        {/* Analytics + reminders */}
        {(metrics.length > 0 || sortedReminders.length > 0) && (
          <section className="grid-split" style={{ marginBottom: "2rem" }}>
            {metrics.length > 0 ? (
              <FeaturedTrend metric={metrics[0]} />
            ) : (
              <div className="card">
                <div className="empty-state" style={{ padding: "2.5rem 1.5rem" }}>
                  <div className="empty-state-icon"><Activity size={24} /></div>
                  <div className="empty-state-title">No trends yet</div>
                  <p className="empty-state-desc" style={{ marginBottom: 0 }}>Upload a report to see how your values change over time.</p>
                </div>
              </div>
            )}

            <div className="card" style={{ display: "flex", flexDirection: "column", overflow: "hidden" }}>
              <div className="card-header">
                <h2 className="section-title"><Bell size={16} color="var(--primary)" /> Upcoming reminders</h2>
                <Link href="/reminders" className="link-arrow">Manage <ArrowRight size={13} /></Link>
              </div>
              {sortedReminders.length === 0 ? (
                <div className="empty-state" style={{ padding: "2rem 1.25rem" }}>
                  <div className="empty-state-icon" style={{ width: 48, height: 48 }}><Calendar size={20} /></div>
                  <div className="empty-state-title" style={{ fontSize: "0.95rem" }}>Nothing scheduled</div>
                  <Link href="/reminders" className="btn btn-soft btn-sm"><Plus size={13} /> Add reminder</Link>
                </div>
              ) : (
                <div className="stagger">
                  {sortedReminders.slice(0, 4).map((r) => {
                    const due = parseISO(r.next_due_date);
                    const isOverdue = isBefore(due, new Date());
                    return (
                      <div key={r.id} className="list-row">
                        <span className={`icon-tile ${isOverdue ? "danger" : ""}`} style={{ width: 34, height: 34, borderRadius: 10 }}>
                          <Calendar size={15} />
                        </span>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontSize: "0.875rem", fontWeight: 600, color: "var(--text-primary)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                            {r.title}
                          </div>
                          <div style={{ fontSize: "0.75rem", color: "var(--text-secondary)", display: "flex", alignItems: "center", gap: "0.375rem" }}>
                            <span style={{ textTransform: "capitalize" }}>{r.category.replace(/_/g, " ")}</span>
                            <span>·</span>
                            <span style={{ color: isOverdue ? "var(--color-error-text)" : undefined, fontWeight: isOverdue ? 600 : 400 }}>
                              {isOverdue ? "Overdue · " : "Due "}{format(due, "MMM d")}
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
          </section>
        )}

        {/* Metrics grid */}
        {metrics.length > 0 && (
          <section style={{ marginBottom: "2rem" }}>
            <div className="section-header">
              <h2 className="section-title">Tracked metrics</h2>
              <Link href="/metrics" className="link-arrow">View all <ArrowRight size={13} /></Link>
            </div>
            <div className="grid-auto stagger">
              {metrics.map((m) => (
                <MetricCard key={m.id} metric={m} />
              ))}
            </div>
          </section>
        )}

        {/* Recent reports */}
        {recentDocs.length > 0 && (
          <section>
            <div className="section-header">
              <h2 className="section-title">Recent activity</h2>
              <Link href="/records" className="link-arrow">All records <ArrowRight size={13} /></Link>
            </div>
            <div className="card stagger" style={{ overflow: "hidden" }}>
              {recentDocs.map((doc) => (
                <Link key={doc.id} href={`/records/${doc.id}`} className="list-row">
                  <span className="icon-tile" style={{ width: 36, height: 36, borderRadius: 10 }}>
                    <FileText size={16} />
                  </span>
                  <div style={{ flex: 1, overflow: "hidden" }}>
                    <div style={{ fontSize: "0.875rem", fontWeight: 600, color: "var(--text-primary)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {doc.original_filename}
                    </div>
                    <div style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>
                      {doc.document_type || "Processing"} · {doc.report_date ? format(new Date(doc.report_date), "MMM d, yyyy") : format(new Date(doc.created_at), "MMM d, yyyy")}
                    </div>
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "0.25rem" }}>
                    <StatusBadge status={doc.processing_status} />
                    {doc.extracted_values_count > 0 && (
                      <span style={{ fontSize: "0.7rem", color: "var(--text-muted)" }}>
                        {doc.verified_values_count}/{doc.extracted_values_count} verified
                      </span>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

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

function StatCard({ href, label, value, icon, foot, tone }: {
  href: string; label: string; value: number | null; icon: React.ReactNode;
  foot: string; tone?: "success" | "warning" | "danger" | "navy";
}) {
  return (
    <Link href={href} className="stat-card">
      <div className="stat-card-top">
        <span className="stat-label">{label}</span>
        <span className={`icon-tile ${tone || ""}`}>{icon}</span>
      </div>
      {value === null
        ? <div className="skeleton" style={{ height: 30, width: 64 }} />
        : <div className="stat-value">{value.toLocaleString()}</div>}
      <div className="stat-foot">{foot}</div>
    </Link>
  );
}

function FeaturedTrend({ metric }: { metric: Metric }) {
  const [series, setSeries] = useState<{ date: string; value: number }[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    metricsApi.series(metric.id).then((res) => {
      const measurements = res.data.measurements || [];
      setSeries(measurements.slice(-12).map((m: Metric) => ({
        date: m.measured_at ? format(new Date(m.measured_at), "MMM d") : "",
        value: m.value,
      })));
    }).catch(() => {}).finally(() => setLoaded(true));
  }, [metric.id]);

  return (
    <div className="card" style={{ display: "flex", flexDirection: "column", minHeight: 300 }}>
      <div className="card-header">
        <div>
          <h2 className="section-title"><Activity size={16} color="var(--primary)" /> {metric.metric_name} trend</h2>
          <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginTop: 2 }}>
            Latest <span className="data-value" style={{ color: "var(--text-primary)", fontWeight: 600 }}>{metric.value} {metric.unit}</span>
            {metric.verification_status === "verified" && (
              <span style={{ marginLeft: 8, color: "var(--color-verified-text)", display: "inline-flex", alignItems: "center", gap: 3 }}>
                <ShieldCheck size={12} /> Verified
              </span>
            )}
          </div>
        </div>
        <Link href={`/metrics/${metric.id}`} className="link-arrow">Details <ArrowRight size={13} /></Link>
      </div>
      <div style={{ flex: 1, padding: "1rem 1rem 0.75rem 0.25rem", minHeight: 220 }}>
        {!loaded ? (
          <div className="skeleton" style={{ height: "100%", minHeight: 200, margin: "0 0.75rem" }} />
        ) : series.length < 2 ? (
          <div className="empty-state" style={{ padding: "2.5rem 1rem" }}>
            <div className="empty-state-title" style={{ fontSize: "0.95rem" }}>Not enough data for a trend</div>
            <p className="empty-state-desc" style={{ marginBottom: 0 }}>A second measurement will unlock the chart.</p>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={series} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="hvTrendFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#2168D5" stopOpacity={0.22} />
                  <stop offset="100%" stopColor="#2168D5" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="#E5EBF3" vertical={false} />
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#8A9BB4" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: "#8A9BB4" }} axisLine={false} tickLine={false} width={44} />
              <Tooltip
                contentStyle={{ fontSize: "0.75rem", borderRadius: 12, border: "1px solid #E5EBF3", boxShadow: "0 8px 24px -8px rgba(20,45,78,0.18)", background: "#fff" }}
                formatter={(v) => [`${v ?? ""} ${metric.unit}`, metric.metric_name]}
              />
              <Area
                type="monotone" dataKey="value" stroke="#2168D5" strokeWidth={2.5}
                fill="url(#hvTrendFill)" dot={false}
                activeDot={{ r: 4, fill: "#2168D5", stroke: "#fff", strokeWidth: 2.5 }}
                animationDuration={700}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}

function MetricCard({ metric }: { metric: Metric }) {
  const [series, setSeries] = useState<{ date: string; value: number }[]>([]);

  useEffect(() => {
    metricsApi.series(metric.id).then((res) => {
      const measurements = res.data.measurements || [];
      setSeries(measurements.slice(-8).map((m: Metric) => ({
        date: m.measured_at || "",
        value: m.value,
      })));
    }).catch(() => {});
  }, [metric.id]);

  const trend = series.length >= 2
    ? series[series.length - 1].value - series[series.length - 2].value
    : 0;

  return (
    <Link href={`/metrics/${metric.id}`} style={{ textDecoration: "none" }}>
      <div className="card-metric">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "0.75rem", gap: "0.5rem" }}>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: "0.8125rem", fontWeight: 600, color: "var(--text-primary)", marginBottom: "0.125rem", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {metric.metric_name}
            </div>
            <div style={{ fontSize: "0.7rem", color: "var(--text-muted)", textTransform: "capitalize" }}>
              {metric.metric_category}
            </div>
          </div>
          {metric.verification_status === "unverified" && (
            <span className="badge badge-unverified"><AlertTriangle size={10} /> Unverified</span>
          )}
        </div>

        <div style={{ display: "flex", alignItems: "flex-end", gap: "0.5rem", marginBottom: "0.75rem" }}>
          <span className="data-value" style={{ fontSize: "1.625rem", fontWeight: 600, color: "var(--text-primary)", lineHeight: 1, letterSpacing: "-0.02em" }}>
            {metric.value}
          </span>
          <span style={{ fontSize: "0.8rem", color: "var(--text-muted)", paddingBottom: "2px" }}>
            {metric.unit}
          </span>
          {series.length >= 2 && (
            <span style={{
              display: "inline-flex", alignItems: "center", gap: "2px",
              fontSize: "0.7rem", fontWeight: 600, marginBottom: "1px",
              padding: "0.1rem 0.4rem", borderRadius: 999,
              background: trend > 0 ? "var(--color-success-bg)" : trend < 0 ? "var(--color-error-bg)" : "var(--color-neutral-100)",
              color: trend > 0 ? "var(--color-success-text)" : trend < 0 ? "var(--color-error-text)" : "var(--text-muted)",
            }}>
              {trend > 0 ? <TrendingUp size={11} /> : trend < 0 ? <TrendingDown size={11} /> : <Minus size={11} />}
              {Math.abs(trend).toFixed(1)}
            </span>
          )}
        </div>

        {series.length > 1 && (
          <div style={{ height: "44px" }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={series}>
                <Line type="monotone" dataKey="value" stroke="#2168D5" strokeWidth={2.25} dot={false} animationDuration={600} />
                <Tooltip
                  contentStyle={{ fontSize: "0.75rem", padding: "4px 10px", borderRadius: 10, border: "1px solid #E5EBF3", background: "#fff" }}
                  formatter={(v) => [`${v ?? ""} ${metric.unit}`, metric.metric_name]}
                  labelFormatter={() => ""}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}

        {metric.measured_at && (
          <div style={{ marginTop: "0.5rem", fontSize: "0.7rem", color: "var(--text-muted)", display: "flex", alignItems: "center", gap: 4 }}>
            <Clock size={11} /> {format(new Date(metric.measured_at), "MMM d, yyyy")}
          </div>
        )}
      </div>
    </Link>
  );
}

function StatusBadge({ status }: { status: string }) {
  if (status === "ready") return (
    <span className="badge badge-verified"><CheckCircle size={10} />Ready</span>
  );
  if (status === "failed") return (
    <span className="badge badge-error"><AlertTriangle size={10} />Failed</span>
  );
  return (
    <span className="badge badge-neutral"><Clock size={10} />{status}</span>
  );
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return "morning";
  if (h < 18) return "afternoon";
  return "evening";
}
