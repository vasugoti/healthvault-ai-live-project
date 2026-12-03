"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  Bell,
  Lock,
  Palette,
  Shield,
  User,
} from "lucide-react";
import AppLayout from "@/components/AppLayout";
import { AppearanceSection } from "@/components/settings/AppearanceSection";
import { DangerZoneSection } from "@/components/settings/DangerZoneSection";
import { NotificationsSection } from "@/components/settings/NotificationsSection";
import { PrivacySection } from "@/components/settings/PrivacySection";
import { ProfileSection } from "@/components/settings/ProfileSection";
import { SecuritySection } from "@/components/settings/SecuritySection";
import {
  PageHeader,
  Tabs,
  TabsList,
  TabsTrigger,
  Toaster,
} from "@/components/ui";
import { useAuth } from "@/lib/auth-context";
import { cn } from "@/lib/utils";

type SettingsSectionId =
  | "profile"
  | "security"
  | "notifications"
  | "appearance"
  | "privacy"
  | "danger";

const SECTIONS: {
  id: SettingsSectionId;
  label: string;
  icon: typeof User;
  danger?: boolean;
}[] = [
  { id: "profile", label: "Profile", icon: User },
  { id: "security", label: "Account & security", icon: Lock },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "appearance", label: "Appearance", icon: Palette },
  { id: "privacy", label: "Privacy & data", icon: Shield },
  { id: "danger", label: "Danger zone", icon: AlertTriangle, danger: true },
];

export default function SettingsPage() {
  const { user, logout, isLoading } = useAuth();
  const router = useRouter();
  const [activeSection, setActiveSection] =
    useState<SettingsSectionId>("profile");

  useEffect(() => {
    if (!isLoading && !user) router.replace("/auth/login");
  }, [user, isLoading, router]);

  if (isLoading || !user) return null;

  return (
    <AppLayout>
      <div className="mx-auto max-w-5xl space-y-6">
        <PageHeader
          title="Settings"
          description="Manage your profile, security, notification email, appearance, and data privacy."
        />

        {/* Mobile Section Tabs */}
        <div className="md:hidden overflow-x-auto pb-1">
          <Tabs
            defaultValue="profile"
            value={activeSection}
            onValueChange={(v) => setActiveSection(v as SettingsSectionId)}
          >
            <TabsList className="w-max">
              {SECTIONS.map((sec) => (
                <TabsTrigger key={sec.id} value={sec.id}>
                  {sec.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </div>

        {/* Two-column Layout */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-[220px_1fr] md:items-start">
          {/* Desktop Left Section Nav */}
          <nav
            aria-label="Settings sections"
            className="hidden md:flex md:sticky md:top-20 md:flex-col gap-1 rounded-[var(--radius-lg)] border border-border bg-surface p-2 shadow-sm"
          >
            {SECTIONS.map(({ id, label, icon: Icon, danger }) => {
              const active = activeSection === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveSection(id)}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex items-center gap-2.5 rounded-[var(--radius-md)] border-0 px-3 py-2 text-left text-sm font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    active
                      ? danger
                        ? "bg-danger-soft text-danger"
                        : "bg-primary-soft text-primary"
                      : danger
                        ? "bg-transparent text-danger/80 hover:bg-danger-soft/60 hover:text-danger"
                        : "bg-transparent text-muted-foreground hover:bg-surface-2 hover:text-foreground"
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">{label}</span>
                </button>
              );
            })}
          </nav>

          {/* Right Content Panel */}
          <div className="min-w-0">
            {activeSection === "profile" && <ProfileSection user={user} />}
            {activeSection === "security" && <SecuritySection />}
            {activeSection === "notifications" && (
              <NotificationsSection accountEmail={user.email} />
            )}
            {activeSection === "appearance" && <AppearanceSection />}
            {activeSection === "privacy" && <PrivacySection />}
            {activeSection === "danger" && (
              <DangerZoneSection onLogout={logout} />
            )}
          </div>
        </div>

        <Toaster position="bottom-right" />
      </div>
    </AppLayout>
  );
}
