"use client";

import { AlertTriangle, Check, Mail, Save, Send } from "lucide-react";
import {
  Alert,
  AlertDescription,
  Button,
  Card,
  CardContent,
  Input,
} from "@/components/ui";

export interface EmailNotificationCardProps {
  userEmail: string;
  effectiveEmail: string;
  notificationEmailInput: string;
  onNotificationEmailChange: (value: string) => void;
  onSave: (e: React.FormEvent) => void;
  onSendTest: () => void;
  saving: boolean;
  sendingTest: boolean;
  statusMsg: { type: "success" | "error"; text: string } | null;
}

export function EmailNotificationCard({
  userEmail,
  effectiveEmail,
  notificationEmailInput,
  onNotificationEmailChange,
  onSave,
  onSendTest,
  saving,
  sendingTest,
  statusMsg,
}: EmailNotificationCardProps) {
  return (
    <Card>
      <CardContent className="space-y-3 p-4 sm:p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-md)] bg-primary-soft text-primary">
              <Mail className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm font-semibold text-foreground">
                Email Reminder Notifications
              </h2>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Active target:{" "}
                <strong className="font-medium text-foreground">
                  {effectiveEmail || userEmail}
                </strong>{" "}
                {notificationEmailInput
                  ? "(Custom)"
                  : "(Default account email)"}
              </p>
            </div>
          </div>

          <form
            onSubmit={onSave}
            className="flex flex-wrap items-center gap-2 lg:justify-end"
          >
            <div className="w-full sm:w-64">
              <Input
                type="email"
                aria-label="Notification email address"
                placeholder={userEmail || "Enter notification email"}
                value={notificationEmailInput}
                onChange={(e) => onNotificationEmailChange(e.target.value)}
              />
            </div>

            <Button
              type="submit"
              variant="primary"
              size="sm"
              isLoading={saving}
            >
              {!saving && <Save className="h-3.5 w-3.5" aria-hidden="true" />}
              Save Email
            </Button>

            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={onSendTest}
              isLoading={sendingTest}
            >
              {!sendingTest && (
                <Send className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              Send Test
            </Button>
          </form>
        </div>

        {statusMsg && (
          <Alert variant={statusMsg.type === "success" ? "success" : "danger"}>
            {statusMsg.type === "success" ? (
              <Check className="h-4 w-4" aria-hidden="true" />
            ) : (
              <AlertTriangle className="h-4 w-4" aria-hidden="true" />
            )}
            <AlertDescription>{statusMsg.text}</AlertDescription>
          </Alert>
        )}
      </CardContent>
    </Card>
  );
}
