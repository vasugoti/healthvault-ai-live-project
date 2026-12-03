"use client";

import { useState } from "react";
import { AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import {
  Alert,
  AlertDescription,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Label,
  PasswordInput,
} from "@/components/ui";
import { settingsApi } from "@/lib/api";

export function SecuritySection() {
  const [currentPwd, setCurrentPwd] = useState("");
  const [newPwd, setNewPwd] = useState("");
  const [saving, setSaving] = useState(false);
  const [pwdError, setPwdError] = useState("");

  const hasChanges = currentPwd.length > 0 || newPwd.length > 0;

  const handleReset = () => {
    setCurrentPwd("");
    setNewPwd("");
    setPwdError("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwdError("");
    if (newPwd.length < 8) {
      setPwdError("New password must be at least 8 characters.");
      return;
    }

    setSaving(true);
    try {
      await settingsApi.changePassword({
        current_password: currentPwd,
        new_password: newPwd,
      });
      toast.success("Password changed.");
      setCurrentPwd("");
      setNewPwd("");
    } catch (err: unknown) {
      setPwdError(
        err instanceof Error ? err.message : "Failed to change password."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Account &amp; security</CardTitle>
        <CardDescription>
          Update your password to keep your medical records protected.
        </CardDescription>
      </CardHeader>

      <form onSubmit={handleSubmit}>
        <CardContent className="space-y-4">
          {pwdError && (
            <Alert variant="danger">
              <AlertTriangle className="h-4 w-4" aria-hidden="true" />
              <AlertDescription>{pwdError}</AlertDescription>
            </Alert>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="current-pwd">Current password</Label>
            <PasswordInput
              id="current-pwd"
              value={currentPwd}
              onChange={(e) => setCurrentPwd(e.target.value)}
              placeholder="Enter current password"
              autoComplete="current-password"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="new-pwd">New password</Label>
            <PasswordInput
              id="new-pwd"
              value={newPwd}
              onChange={(e) => setNewPwd(e.target.value)}
              placeholder="8+ characters"
              autoComplete="new-password"
            />
          </div>
        </CardContent>

        {hasChanges && (
          <CardFooter className="justify-end gap-2 border-t border-border bg-surface-2/40 pt-4">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={handleReset}
              disabled={saving}
            >
              Clear
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              isLoading={saving}
            >
              {saving ? "Updating..." : "Change password"}
            </Button>
          </CardFooter>
        )}
      </form>
    </Card>
  );
}
