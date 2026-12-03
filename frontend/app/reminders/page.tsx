"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  addDays,
  endOfDay,
  format,
  isAfter,
  isBefore,
  isValid,
  parseISO,
  startOfDay,
} from "date-fns";
import {
  AlertCircle,
  AlertTriangle,
  Bell,
  Calendar,
  ChevronDown,
  Clock,
  Plus,
  RefreshCw,
} from "lucide-react";
import { toast } from "sonner";
import AddReminderModal, {
  type ReminderItem,
} from "@/components/AddReminderModal";
import AppLayout from "@/components/AppLayout";
import { EmailNotificationCard } from "@/components/reminders/EmailNotificationCard";
import { ReminderRow } from "@/components/reminders/ReminderRow";
import { REMINDER_CATEGORIES } from "@/components/reminders/types";
import {
  Alert,
  AlertDescription,
  AlertTitle,
  Badge,
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  EmptyState,
  PageHeader,
  Skeleton,
  StatCard,
  Toaster,
} from "@/components/ui";
import { remindersApi, settingsApi } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { cn } from "@/lib/utils";

export default function RemindersPage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  const [reminders, setReminders] = useState<ReminderItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [completedOpen, setCompletedOpen] = useState(false);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingReminder, setEditingReminder] = useState<ReminderItem | null>(
    null
  );
  const [deleteTarget, setDeleteTarget] = useState<ReminderItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Email Notification settings state
  const [notificationEmailInput, setNotificationEmailInput] = useState("");
  const [effectiveEmail, setEffectiveEmail] = useState("");
  const [savingEmail, setSavingEmail] = useState(false);
  const [sendingTest, setSendingTest] = useState(false);
  const [emailStatusMsg, setEmailStatusMsg] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    if (!isLoading && !user) router.replace("/auth/login");
  }, [user, isLoading, router]);

  const loadReminders = useCallback(async () => {
    setError(null);
    try {
      const res = await remindersApi.list();
      setReminders(res.data || []);
    } catch {
      setError("We couldn't load your reminders right now. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  const loadNotificationEmail = useCallback(async () => {
    try {
      const profileRes = await settingsApi.getProfile();
      const notifEmail = profileRes.data.notification_email || "";
      const effEmail =
        profileRes.data.effective_notification_email ||
        profileRes.data.email ||
        "";
      setNotificationEmailInput(notifEmail);
      setEffectiveEmail(effEmail);
    } catch {
      // Optional settings preview; leave defaults
    }
  }, []);

  useEffect(() => {
    if (user) {
      loadReminders();
      loadNotificationEmail();
    }
  }, [user, loadReminders, loadNotificationEmail]);

  const handleMarkComplete = async (reminder: ReminderItem) => {
    const due = parseISO(reminder.next_due_date);
    const todayEnd = endOfDay(new Date());

    if (isValid(due) && isAfter(due, todayEnd)) {
      toast.warning(
        `"${reminder.title}" is scheduled for ${format(due, "MMM d, yyyy")}. Reminders can only be completed on or after their due date.`
      );
      return;
    }

    try {
      await remindersApi.complete(reminder.id);
      toast.success(`Marked "${reminder.title}" as completed.`);
      await loadReminders();
    } catch (err: unknown) {
      const detailMsg =
        (err as { response?: { data?: { detail?: string } } })?.response?.data
          ?.detail || "Failed to mark reminder completed.";
      toast.error(detailMsg);
    }
  };

  const handleToggleActive = async (reminder: ReminderItem) => {
    try {
      await remindersApi.update(reminder.id, {
        is_active: !reminder.is_active,
      });
      toast.success(
        reminder.is_active
          ? `Paused "${reminder.title}".`
          : `Enabled "${reminder.title}".`
      );
      await loadReminders();
    } catch {
      toast.error("Failed to update reminder status.");
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await remindersApi.delete(deleteTarget.id);
      toast.success(`Deleted "${deleteTarget.title}".`);
      setDeleteTarget(null);
      await loadReminders();
    } catch {
      toast.error("Failed to delete reminder.");
    } finally {
      setDeleting(false);
    }
  };

  const handleSaveNotificationEmail = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setSavingEmail(true);
    setEmailStatusMsg(null);
    try {
      const target = notificationEmailInput.trim()
        ? notificationEmailInput.trim()
        : null;
      const res = await settingsApi.updateNotificationEmail(target);
      setEffectiveEmail(
        res.data.effective_notification_email || user?.email || ""
      );
      setEmailStatusMsg({
        type: "success",
        text: res.data.message || "Notification email saved successfully!",
      });
    } catch (err: unknown) {
      const detail = (
        err as { response?: { data?: { detail?: string } } }
      )?.response?.data?.detail;
      setEmailStatusMsg({
        type: "error",
        text: detail || "Failed to update notification email.",
      });
    } finally {
      setSavingEmail(false);
    }
  };

  const handleSendTestEmail = async () => {
    setSendingTest(true);
    setEmailStatusMsg(null);
    try {
      const res = await settingsApi.sendTestEmail();
      setEmailStatusMsg({
        type: "success",
        text:
          res.data?.message ||
          `Test email sent to ${effectiveEmail}! Check your inbox.`,
      });
    } catch (err: unknown) {
      const detail = (
        err as { response?: { data?: { detail?: string } } }
      )?.response?.data?.detail;
      setEmailStatusMsg({
        type: "error",
        text:
          detail ||
          "Failed to send test email. Ensure SMTP settings are configured in backend/.env",
      });
    } finally {
      setSendingTest(false);
    }
  };

  const handleOpenEdit = (reminder: ReminderItem) => {
    setEditingReminder(reminder);
    setIsModalOpen(true);
  };

  const handleOpenAdd = () => {
    setEditingReminder(null);
    setIsModalOpen(true);
  };

  const stats = useMemo(() => {
    const now = new Date();
    const todayStart = startOfDay(now);
    const thirtyDaysHence = addDays(now, 30);
    const active = reminders.filter((r) => r.is_active);
    const overdue = active.filter((r) => {
      const d = parseISO(r.next_due_date);
      return isValid(d) && isBefore(d, todayStart);
    }).length;
    const dueSoon = active.filter((r) => {
      const d = parseISO(r.next_due_date);
      return isValid(d) && !isBefore(d, todayStart) && isBefore(d, thirtyDaysHence);
    }).length;
    const recurring = active.filter(
      (r) => r.reminder_type === "recurring"
    ).length;

    return { overdue, dueSoon, recurring };
  }, [reminders]);

  const categoryFiltered = useMemo(() => {
    if (activeCategory === "all") return reminders;
    return reminders.filter((r) => r.category === activeCategory);
  }, [reminders, activeCategory]);

  const { todayReminders, upcomingReminders, completedReminders } =
    useMemo(() => {
      const todayEnd = endOfDay(new Date());
      const todayList: ReminderItem[] = [];
      const upcomingList: ReminderItem[] = [];
      const completedList: ReminderItem[] = [];

      const byDueAsc = (a: ReminderItem, b: ReminderItem) => {
        const tA = new Date(a.next_due_date).getTime();
        const tB = new Date(b.next_due_date).getTime();
        return tA - tB;
      };

      for (const r of categoryFiltered) {
        const due = parseISO(r.next_due_date);
        if (!r.is_active) {
          completedList.push(r);
          continue;
        }
        if (isValid(due) && !isAfter(due, todayEnd)) {
          todayList.push(r);
        } else {
          upcomingList.push(r);
        }
        if (r.last_completed_date != null) {
          completedList.push(r);
        }
      }

      todayList.sort(byDueAsc);
      upcomingList.sort(byDueAsc);

      return {
        todayReminders: todayList,
        upcomingReminders: upcomingList,
        completedReminders: completedList,
      };
    }, [categoryFiltered]);

  if (isLoading || !user) return null;

  return (
    <AppLayout>
      <div className="mx-auto max-w-5xl space-y-6">
        <PageHeader
          title="Reminders"
          description="Schedule routine lab tests, blood sugar checks, and follow-up doctor visits."
          actions={
            <Button type="button" variant="primary" onClick={handleOpenAdd}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add reminder
            </Button>
          }
        />

        {/* Email Reminder Notifications Settings */}
        <EmailNotificationCard
          userEmail={user.email || ""}
          effectiveEmail={effectiveEmail}
          notificationEmailInput={notificationEmailInput}
          onNotificationEmailChange={setNotificationEmailInput}
          onSave={handleSaveNotificationEmail}
          onSendTest={handleSendTestEmail}
          saving={savingEmail}
          sendingTest={sendingTest}
          statusMsg={emailStatusMsg}
        />

        {/* Summary KPI Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <StatCard
            label="Overdue Tests"
            value={stats.overdue}
            delta={stats.overdue > 0 ? "Needs attention" : "On track"}
            deltaTone={stats.overdue > 0 ? "warning" : "success"}
            icon={<AlertTriangle className="h-4 w-4" />}
          />
          <StatCard
            label="Due Next 30 Days"
            value={stats.dueSoon}
            icon={<Clock className="h-4 w-4" />}
            footnote="Lab tests or checkups due soon"
          />
          <StatCard
            label="Active Recurring"
            value={stats.recurring}
            icon={<RefreshCw className="h-4 w-4" />}
            footnote="Auto-advancing test schedules"
          />
        </div>

        {/* Category filter chips */}
        {reminders.length > 0 && (
          <div
            role="group"
            aria-label="Filter reminders by category"
            className="flex flex-wrap items-center gap-1.5"
          >
            {REMINDER_CATEGORIES.map((cat) => {
              const active = activeCategory === cat.value;
              return (
                <button
                  key={cat.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setActiveCategory(cat.value)}
                  className={cn(
                    "rounded-full border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    active
                      ? "border-primary/30 bg-primary-soft text-primary"
                      : "border-border bg-surface text-muted-foreground hover:bg-surface-2 hover:text-foreground"
                  )}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        )}

        {/* Main Content */}
        {loading ? (
          <div
            className="space-y-3"
            aria-busy="true"
            aria-label="Loading reminders"
          >
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton
                key={i}
                className="h-24 w-full rounded-[var(--radius-lg)]"
              />
            ))}
          </div>
        ) : error ? (
          <Alert variant="danger">
            <AlertCircle className="h-4 w-4" aria-hidden="true" />
            <AlertTitle>Unable to load reminders</AlertTitle>
            <AlertDescription className="space-y-3">
              <p>{error}</p>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={loadReminders}
              >
                Try again
              </Button>
            </AlertDescription>
          </Alert>
        ) : categoryFiltered.length === 0 ? (
          <EmptyState
            size="lg"
            icon={<Bell className="h-5 w-5" />}
            title={
              activeCategory === "all"
                ? "No reminders scheduled"
                : "No matching reminders"
            }
            description={
              activeCategory === "all"
                ? "Schedule recurring reminders for periodic diabetes reports, lipid panels, or annual checkups."
                : "No reminders found in this category."
            }
            action={
              activeCategory === "all" ? (
                <Button type="button" variant="primary" onClick={handleOpenAdd}>
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  Add reminder
                </Button>
              ) : (
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setActiveCategory("all")}
                >
                  Show all categories
                </Button>
              )
            }
          />
        ) : (
          <div className="space-y-7">
            {/* Section 1: Today (Due today + Overdue) */}
            <section aria-labelledby="section-today" className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <h2
                    id="section-today"
                    className="text-sm font-semibold text-foreground"
                  >
                    Today &amp; Overdue
                  </h2>
                  <Badge
                    variant={todayReminders.length > 0 ? "warning" : "neutral"}
                    className="font-mono"
                  >
                    {todayReminders.length}
                  </Badge>
                </div>
              </div>

              {todayReminders.length === 0 ? (
                <div className="rounded-[var(--radius-lg)] border border-dashed border-border bg-surface px-4 py-5 text-center text-xs text-muted-foreground">
                  Nothing due today or overdue.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {todayReminders.map((r) => (
                    <ReminderRow
                      key={r.id}
                      reminder={r}
                      onComplete={handleMarkComplete}
                      onToggleActive={handleToggleActive}
                      onEdit={handleOpenEdit}
                      onDelete={setDeleteTarget}
                    />
                  ))}
                </div>
              )}
            </section>

            {/* Section 2: Upcoming */}
            <section aria-labelledby="section-upcoming" className="space-y-3">
              <div className="flex items-center gap-2">
                <Calendar
                  className="h-4 w-4 text-primary"
                  aria-hidden="true"
                />
                <h2
                  id="section-upcoming"
                  className="text-sm font-semibold text-foreground"
                >
                  Upcoming
                </h2>
                <Badge variant="neutral" className="font-mono">
                  {upcomingReminders.length}
                </Badge>
              </div>

              {upcomingReminders.length === 0 ? (
                <div className="rounded-[var(--radius-lg)] border border-dashed border-border bg-surface px-4 py-5 text-center text-xs text-muted-foreground">
                  No upcoming reminders scheduled.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {upcomingReminders.map((r) => (
                    <ReminderRow
                      key={r.id}
                      reminder={r}
                      onComplete={handleMarkComplete}
                      onToggleActive={handleToggleActive}
                      onEdit={handleOpenEdit}
                      onDelete={setDeleteTarget}
                    />
                  ))}
                </div>
              )}
            </section>

            {/* Section 3: Completed / Paused (Collapsible) */}
            {completedReminders.length > 0 && (
              <section aria-labelledby="section-completed" className="space-y-3">
                <button
                  type="button"
                  id="section-completed"
                  aria-expanded={completedOpen}
                  onClick={() => setCompletedOpen((prev) => !prev)}
                  className="flex w-full items-center justify-between rounded-[var(--radius-lg)] border border-border bg-surface-2/60 px-4 py-2.5 text-left transition-colors hover:bg-surface-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <span className="flex items-center gap-2 text-sm font-semibold text-foreground">
                    <span>Completed &amp; Paused</span>
                    <Badge variant="neutral" className="font-mono">
                      {completedReminders.length}
                    </Badge>
                  </span>
                  <ChevronDown
                    className={cn(
                      "h-4 w-4 text-muted-foreground transition-transform duration-150",
                      completedOpen && "rotate-180"
                    )}
                    aria-hidden="true"
                  />
                </button>

                {completedOpen && (
                  <div className="space-y-2.5">
                    {completedReminders.map((r) => (
                      <ReminderRow
                        key={`completed-${r.id}`}
                        reminder={r}
                        onComplete={handleMarkComplete}
                        onToggleActive={handleToggleActive}
                        onEdit={handleOpenEdit}
                        onDelete={setDeleteTarget}
                      />
                    ))}
                  </div>
                )}
              </section>
            )}
          </div>
        )}

        <AddReminderModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSuccess={loadReminders}
          editReminder={editingReminder}
        />

        {/* Delete confirmation Dialog */}
        <Dialog
          open={Boolean(deleteTarget)}
          onOpenChange={(open) => {
            if (!open && !deleting) setDeleteTarget(null);
          }}
        >
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Delete reminder?</DialogTitle>
              <DialogDescription>
                {deleteTarget &&
                  `This will permanently delete "${deleteTarget.title}".`}
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button
                type="button"
                variant="secondary"
                onClick={() => setDeleteTarget(null)}
                disabled={deleting}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="destructive"
                onClick={handleConfirmDelete}
                isLoading={deleting}
              >
                {deleting ? "Deleting..." : "Delete"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Toaster position="bottom-right" />
      </div>
    </AppLayout>
  );
}
