"use client";

import { useCallback, useEffect, useState } from "react";
import { Mail, Send } from "lucide-react";
import { toast } from "sonner";
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Input,
  Label,
  Skeleton,
  Switch,
} from "@/components/ui";
import { settingsApi } from "@/lib/api";

export interface NotificationsSectionProps {
  accountEmail: string;
}

export function NotificationsSection({
  accountEmail,
}: NotificationsSectionProps) {
  const [loading, setLoading] = useState(true);
  const [savedCustomEmail, setSavedCustomEmail] = useState("");
  const [useCustomEmail, setUseCustomEmail] = useState(false);
  const [customEmailInput, setCustomEmailInput] = useState("");
  const [effectiveEmail, setEffectiveEmail] = useState(accountEmail);
  const [saving, setSaving] = useState(false);
  const [sendingTest, setSendingTest] = useState(false);

  const loadNotificationSettings = useCallback(async () => {
    setLoading(true);
    try {
      const res = await settingsApi.getProfile();
      const notifEmail: string = res.data.notification_email || "";
      const effEmail: string =
        res.data.effective_notification_email ||
        res.data.email ||
        accountEmail;
      setSavedCustomEmail(notifEmail);
      setCustomEmailInput(notifEmail);
      setUseCustomEmail(Boolean(notifEmail));
      setEffectiveEmail(effEmail);
    } catch {
      // Keep fallback accountEmail
    } finally {
      setLoading(false);
    }
  }, [accountEmail]);

  useEffect(() => {
    loadNotificationSettings();
  }, [loadNotificationSettings]);

  const targetEmailValue = useCustomEmail ? customEmailInput.trim() : "";
  const isDirty = targetEmailValue !== savedCustomEmail;

  const handleReset = () => {
    setUseCustomEmail(Boolean(savedCustomEmail));
    setCustomEmailInput(savedCustomEmail);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = useCustomEmail && customEmailInput.trim()
        ? customEmailInput.trim()
        : null;
      const res = await settingsApi.updateNotificationEmail(payload);
      const nextSaved = payload || "";
      setSavedCustomEmail(nextSaved);
      setCustomEmailInput(nextSaved);
      setUseCustomEmail(Boolean(nextSaved));
      setEffectiveEmail(
        res.data.effective_notification_email || accountEmail
      );
      toast.success(
        res.data.message || "Notification email settings updated."
      );
    } catch (err: unknown) {
      const detail = (
        err as { response?: { data?: { detail?: string } } }
      )?.response?.data?.detail;
      toast.error(detail || "Failed to update notification email.");
    } finally {
      setSaving(false);
    }
  };

  const handleSendTest = async () => {
    setSendingTest(true);
    try {
      const res = await settingsApi.sendTestEmail();
      toast.success(
        res.data?.message || `Test email sent to ${effectiveEmail}.`
      );
    } catch (err: unknown) {
      const detail = (
        err as { response?: { data?: { detail?: string } } }
      )?.response?.data?.detail;
      toast.error(detail || "Failed to send test email.");
    } finally {
      setSendingTest(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Notifications</CardTitle>
        <CardDescription>
          Choose which email address receives your health test reminders.
        </CardDescription>
      </CardHeader>

      {loading ? (
        <CardContent className="space-y-4">
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-10 w-full" />
        </CardContent>
      ) : (
        <form onSubmit={handleSave}>
          <CardContent className="space-y-5">
            {/* Switch row */}
            <label className="flex cursor-pointer items-center justify-between gap-4 rounded-[var(--radius-lg)] border border-border bg-surface-2/40 p-4">
              <div className="space-y-0.5">
                <div className="text-sm font-medium text-foreground">
                  Use a custom reminder email
                </div>
                <p className="text-xs text-muted-foreground">
                  Send reminder alerts to a separate inbox instead of your
                  account email ({accountEmail}).
                </p>
              </div>
              <Switch
                checked={useCustomEmail}
                onChange={(e) => setUseCustomEmail(e.target.checked)}
                aria-label="Use a custom reminder email"
              />
            </label>

            {useCustomEmail && (
              <div className="space-y-1.5">
                <Label htmlFor="settings-notif-email">
                  Notification email address
                </Label>
                <Input
                  id="settings-notif-email"
                  type="email"
                  placeholder={accountEmail || "Enter notification email"}
                  value={customEmailInput}
                  onChange={(e) => setCustomEmailInput(e.target.value)}
                  required={useCustomEmail}
                />
              </div>
            )}

            {/* Active target + Send test */}
            <div className="flex flex-col gap-3 rounded-[var(--radius-lg)] border border-border bg-surface p-3.5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2.5 text-xs text-muted-foreground">
                <Mail className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                <span>
                  Active destination:{" "}
                  <strong className="font-medium text-foreground">
                    {effectiveEmail}
                  </strong>
                </span>
              </div>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={handleSendTest}
                isLoading={sendingTest}
              >
                {!sendingTest && (
                  <Send className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                Send test email
              </Button>
            </div>
          </CardContent>

          {isDirty && (
            <CardFooter className="justify-end gap-2 border-t border-border bg-surface-2/40 pt-4">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={handleReset}
                disabled={saving}
              >
                Discard
              </Button>
              <Button
                type="submit"
                variant="primary"
                size="sm"
                isLoading={saving}
              >
                {saving ? "Saving..." : "Save changes"}
              </Button>
            </CardFooter>
          )}
        </form>
      )}
    </Card>
  );
}
