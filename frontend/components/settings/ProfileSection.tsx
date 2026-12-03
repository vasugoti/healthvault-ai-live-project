"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  Avatar,
  AvatarFallback,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Input,
  Label,
  Select,
} from "@/components/ui";
import { settingsApi } from "@/lib/api";

export interface ProfileSectionProps {
  user: {
    full_name: string;
    email: string;
    date_of_birth?: string | null;
    sex?: string | null;
  };
}

function getInitials(name: string, email: string): string {
  const cleaned = name.trim();
  if (!cleaned) return email.slice(0, 2).toUpperCase();
  const parts = cleaned.split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function ProfileSection({ user }: ProfileSectionProps) {
  const initialName = user.full_name || "";
  const initialDob = user.date_of_birth || "";
  const initialSex = user.sex || "";

  const [fullName, setFullName] = useState(initialName);
  const [dob, setDob] = useState(initialDob);
  const [sex, setSex] = useState(initialSex);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setFullName(user.full_name || "");
    setDob(user.date_of_birth || "");
    setSex(user.sex || "");
  }, [user]);

  const isDirty =
    fullName !== initialName || dob !== initialDob || sex !== initialSex;

  const handleReset = () => {
    setFullName(initialName);
    setDob(initialDob);
    setSex(initialSex);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await settingsApi.updateProfile({
        full_name: fullName,
        date_of_birth: dob || null,
        sex: sex || null,
      });
      toast.success("Profile updated.");
    } catch {
      toast.error("Failed to update profile. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Profile</CardTitle>
        <CardDescription>
          Manage your personal details used across your health vault.
        </CardDescription>
      </CardHeader>

      <form onSubmit={handleSave}>
        <CardContent className="space-y-5">
          {/* Avatar + Identity */}
          <div className="flex items-center gap-4 rounded-[var(--radius-lg)] border border-border bg-surface-2/50 p-3.5">
            <Avatar className="h-12 w-12">
              <AvatarFallback className="bg-primary-soft text-sm font-semibold text-primary">
                {getInitials(fullName, user.email)}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <div className="truncate text-sm font-semibold text-foreground">
                {fullName || "HealthVault Member"}
              </div>
              <div className="truncate text-xs text-muted-foreground">
                {user.email}
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="settings-name">Full name</Label>
            <Input
              id="settings-name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="settings-email">Email address</Label>
            <Input id="settings-email" value={user.email} disabled />
            <p className="text-xs text-subtle-foreground">
              Email cannot be changed.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="settings-dob">Date of birth</Label>
              <Input
                id="settings-dob"
                type="date"
                value={dob}
                onChange={(e) => setDob(e.target.value)}
                className="font-mono"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="settings-sex">Biological sex</Label>
              <Select
                id="settings-sex"
                value={sex}
                onChange={(e) => setSex(e.target.value)}
              >
                <option value="">Prefer not to say</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </Select>
            </div>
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
    </Card>
  );
}
