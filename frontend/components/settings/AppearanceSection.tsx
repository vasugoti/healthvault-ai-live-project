"use client";

import { Check, Monitor, Moon, Sun } from "lucide-react";
import { useTheme, type Theme } from "@/components/ThemeProvider";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui";
import { cn } from "@/lib/utils";

const THEME_OPTIONS: {
  value: Theme;
  label: string;
  description: string;
  icon: typeof Sun;
}[] = [
  {
    value: "light",
    label: "Light",
    description: "Clean clinical light surface for daytime reading.",
    icon: Sun,
  },
  {
    value: "dark",
    label: "Dark",
    description: "Low-glare dark workspace for comfortable night review.",
    icon: Moon,
  },
  {
    value: "system",
    label: "System",
    description: "Automatically matches your operating system appearance.",
    icon: Monitor,
  },
];

export function AppearanceSection() {
  const { theme, setTheme } = useTheme();

  return (
    <Card>
      <CardHeader>
        <CardTitle>Appearance</CardTitle>
        <CardDescription>
          Choose how HealthVault AI looks across your devices. Changes apply
          immediately.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <div
          role="radiogroup"
          aria-label="Theme preference"
          className="grid grid-cols-1 gap-3 sm:grid-cols-3"
        >
          {THEME_OPTIONS.map((option) => {
            const Icon = option.icon;
            const selected = theme === option.value;

            return (
              <button
                key={option.value}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => setTheme(option.value)}
                className={cn(
                  "relative flex flex-col items-start gap-2.5 rounded-[var(--radius-lg)] border p-4 text-left transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  selected
                    ? "border-primary bg-primary-soft/60 shadow-sm"
                    : "border-border bg-surface hover:border-border-strong hover:bg-surface-2/50"
                )}
              >
                <div className="flex w-full items-center justify-between">
                  <div
                    className={cn(
                      "flex h-9 w-9 items-center justify-center rounded-[var(--radius-md)] border",
                      selected
                        ? "border-primary/30 bg-primary text-primary-foreground"
                        : "border-border bg-surface-2 text-muted-foreground"
                    )}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </div>
                  {selected && (
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary text-primary-foreground">
                      <Check className="h-3 w-3" aria-hidden="true" />
                    </span>
                  )}
                </div>

                <div className="space-y-0.5">
                  <div className="text-sm font-semibold text-foreground">
                    {option.label}
                  </div>
                  <p className="text-xs leading-4 text-muted-foreground">
                    {option.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
