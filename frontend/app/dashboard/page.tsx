"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Activity, Bell, FileText, Pill, Plus, Upload } from "lucide-react";
import { parseISO, isToday } from "date-fns";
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
  Card,
  Button,
  buttonVariants,
  Skeleton,
} from "@/components/ui";
import { cn } from "@/lib/utils";

import { RecordTypesCard } from "@/components/dashboard/RecordTypesCard";

async function loadRecords() {
  const pageSize = 100;
  const first = await documentsApi.list({ page: 1, page_size: pageSize });
  const { total, pages } = first.data;
  const records: DashboardDocumentItem[] = [...first.data.items];
  for (let page = 2; page <= pages; page++) {
    const response = await documentsApi.list({page, page_size: pageSize});
    records.push(...response.data.items);
  }
  if (new Set(records.map(r => r.id)).size !== total || records.length !== total) {
    throw new Error("Record collection changed during loading.");
  }
  return records.sort((a,b) => Date.parse(b.created_at) - Date.parse(a.created_at));
}

interface WidgetErrors {
  metrics?: string | null;
  unverified?: string;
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
  const requestNumber = useRef(0);
  const [errors, setErrors] = useState<WidgetErrors>({});
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [completing, setCompleting] = useState<string | null>(null);

  useEffect(() => {
    if (!isLoading && !user) router.replace("/auth/login");
  }, [user, isLoading, router]);

  const loadDashboard = useCallback((signal?: AbortSignal) => {
    const request = ++requestNumber.current;
    return Promise.allSettled([
      metricsApi.list({ page_size: 8 }),
      metricsApi.unverified(),
      loadRecords(),
      remindersApi.list({ is_active: true }),
      medicationsApi.list(),
    ]).then(([metricsRes, unverifiedRes, docsRes, remindersRes, medsRes]) => {
      if (signal?.aborted || request !== requestNumber.current) return;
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
      } else {
        nextErrors.unverified = "Unable to check unverified readings.";
      }

      if (docsRes.status === "fulfilled") {
        const items = docsRes.value;
        setRecentDocs(items);
        setDocsTotal(items.length);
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
      } else {
        nextErrors.medications = "Unable to load medications.";
      }

      setErrors(nextErrors);
    }).catch(() => {
      if (!signal?.aborted && request === requestNumber.current) {
        const message = "Unable to load dashboard data.";
        setErrors({docs: message, metrics: message, medications: message, reminders: message});
      }
    }).finally(() => {
      if (!signal?.aborted && request === requestNumber.current) setLoading(false);
    });
  }, []);

  const refreshDashboard = () => {
    setLoading(true);
    return loadDashboard();
  };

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
    if (!user) return;
    const controller = new AbortController();
    void loadDashboard(controller.signal);
    return () => controller.abort();
  }, [user, loadDashboard]);

  if (isLoading || !user) return null;

  const sortedReminders = [...reminders].sort(
    (a, b) =>
      new Date(a.next_due_date).getTime() - new Date(b.next_due_date).getTime()
  );
  const summary = [
    {label: "Total records", value: docsTotal, icon: FileText, href: "/records", error: errors.docs},
    {label: "Metrics tracked", value: metricsTotal, icon: Activity, href: "/metrics", error: errors.metrics},
    {label: "Active medications", value: medications.filter(m => !m.status || m.status.toLowerCase() === "active").length, icon: Pill, href: "/medications", error: errors.medications},
    {label: "Reminders today", value: reminders.filter(r => r.is_active && isToday(parseISO(r.next_due_date))).length, icon: Bell, href: "/reminders", error: errors.reminders},
  ];
  return (
    <AppLayout>
      <div className="hv-dashboard">
        <header className="hv-heading">
          <h1>Your health overview</h1>
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" onClick={() => setIsModalOpen(true)}><Plus size={16}/>Log metric</Button>
            <Link href="/records#upload-report" className={cn(buttonVariants({variant:"primary"}), "no-underline")}><Upload size={16}/>Upload report</Link>
          </div>
        </header>
        <section className="hv-summary" aria-label="Health summary">
          {summary.map(({label,value,icon: Icon,href,error}) => <Card key={label} className="hv-stat">
            <div className="hv-icon"><Icon size={20}/></div>
            <div><Link href={href}>{label}</Link>
              {loading ? <Skeleton className="h-7 w-12"/> : error ? <Button size="sm" variant="secondary" onClick={refreshDashboard} aria-label={"Retry " + label}>Retry</Button> : <strong>{value}</strong>}
            </div>
          </Card>)}
        </section>
        <section className="hv-charts" aria-label="Charts">
          <HealthTrendsCard metrics={metrics} loading={loading} error={errors.metrics} onRetry={refreshDashboard}/>
          <RecordTypesCard records={recentDocs} loading={loading} error={errors.docs} onRetry={refreshDashboard}/>
        </section>
        <RecentRecordsCard records={recentDocs} loading={loading} error={errors.docs} onRetry={refreshDashboard}/>
        <section className="hv-more" aria-label="Care overview">
          <NeedsAttentionCard metrics={metrics} unverifiedCount={unverifiedCount} loading={loading} error={errors.metrics || errors.unverified} onRetry={refreshDashboard}/>
          <TodaysMedicationsCard medications={medications} loading={loading} error={errors.medications} onRetry={refreshDashboard}/>
          <UpcomingRemindersCard reminders={sortedReminders} loading={loading} error={errors.reminders} completingId={completing} onComplete={handleCompleteReminder} onRetry={refreshDashboard}/>
          {!loading && !errors.docs && !errors.metrics && !errors.unverified && <AiInsightCard metricsTotal={metricsTotal} docsTotal={docsTotal} unverifiedCount={unverifiedCount}/>}
        </section>
        <AddMetricModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSuccess={refreshDashboard}
        />
      </div>
    </AppLayout>
  );
}
