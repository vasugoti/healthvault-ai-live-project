"use client";

import React, { useEffect, useState } from "react";
import { Monitor, Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils";
import { type Theme, useTheme } from "@/components/ThemeProvider";

export interface ThemeToggleProps {
  variant?: "icon" | "segmented";
  className?: string;
}

const THEME_OPTIONS: { value: Theme; label: string; Icon: React.ComponentType<{ className?: string }> }[] = [
  { value: "light", label: "Light", Icon: Sun },
  { value: "dark", label: "Dark", Icon: Moon },
  { value: "system", label: "System", Icon: Monitor },
];

export function ThemeToggle({ variant = "icon", className }: ThemeToggleProps) {
  const { theme, resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (variant === "segmented") {
    return (
      <div
        role="group"
        aria-label="Theme"
        className={cn(
          "inline-flex items-center gap-1 rounded-[var(--radius-md)] border border-border bg-surface-2 p-1",
          className
        )}
      >
        {THEME_OPTIONS.map(({ value, label, Icon }) => {
          const active = mounted && theme === value;
          return (
            <button
              key={value}
              type="button"
              onClick={() => setTheme(value)}
              aria-pressed={active}
              className={cn(
                "inline-flex min-h-10 items-center gap-1.5 rounded-[6px] px-3 text-xs font-medium transition-colors duration-150 cursor-pointer border-0",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                active
                  ? "bg-surface text-primary shadow-sm"
                  : "bg-transparent text-muted-foreground hover:text-foreground"
              )}
            >
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{label}</span>
            </button>
          );
        })}
      </div>
    );
  }

  const nextTheme: Theme = theme === "light" ? "dark" : theme === "dark" ? "system" : "light";
  const currentLabel = !mounted
    ? "Toggle theme"
    : theme === "system"
      ? `Theme: System (${resolvedTheme}). Switch to light`
      : theme === "dark"
        ? "Theme: Dark. Switch to system"
        : "Theme: Light. Switch to dark";

  const ActiveIcon = !mounted
    ? Sun
    : theme === "system"
      ? Monitor
      : resolvedTheme === "dark"
        ? Moon
        : Sun;

  return (
    <button
      type="button"
      onClick={() => setTheme(nextTheme)}
      aria-label={currentLabel}
      title={currentLabel}
      className={cn(
        "inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-md)] border border-border bg-surface text-muted-foreground transition-colors duration-150 cursor-pointer",
        "hover:bg-surface-2 hover:text-foreground",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
        className
      )}
    >
      <ActiveIcon className="h-4 w-4" aria-hidden="true" />
    </button>
  );
}
