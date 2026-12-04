"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AlertTriangle, ArrowRight, Pill } from "lucide-react";
import {
  Alert,
  AlertDescription,
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Checkbox,
  EmptyState,
  Skeleton,
} from "@/components/ui";

export interface DashboardMedicationItem {
  id: string;
  name: string;
  dosage: string;
  frequency?: string | null;
  status?: string | null;
  category?: string | null;
}

export function TodaysMedicationsCard({
  medications,
  loading,
  error,
  onRetry,
}: {
  medications: DashboardMedicationItem[];
  loading: boolean;
  error?: string | null;
  onRetry: () => void;
}) {
  const [checkedIds, setCheckedIds] = useState<Record<string, boolean>>({});

  const activeMeds = medications.filter(
    (m) => !m.status || m.status.toLowerCase() === "active"
  );

  const toggleMed = (id: string) => {
    setCheckedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between gap-2 space-y-0">
        <CardTitle className="flex items-center gap-2 text-base">
          <Pill className="h-4 w-4 text-primary" aria-hidden="true" />
          <span>Today&apos;s medications</span>
        </CardTitle>
        <Link
          href="/medications"
          className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline no-underline"
        >
          <span>Manage</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </CardHeader>

      <CardContent>
        {error ? (
          <Alert variant="destructive">
            <AlertTriangle className="h-4 w-4" aria-hidden="true" />
            <AlertDescription className="flex w-full items-center justify-between gap-2">
              <span>{error}</span>
              <Button type="button" variant="secondary" size="sm" onClick={onRetry}>
                Retry
              </Button>
            </AlertDescription>
          </Alert>
        ) : loading ? (
          <div className="space-y-2.5">
            <Skeleton className="h-11 w-full" />
            <Skeleton className="h-11 w-full" />
            <Skeleton className="h-11 w-full" />
          </div>
        ) : activeMeds.length === 0 ? (
          <EmptyState
            size="sm"
            icon={<Pill className="h-5 w-5" />}
            title="No active medications"
            description="Add medications to keep your daily schedule handy."
            action={
              <Link
                href="/medications"
                className="text-xs font-medium text-primary hover:underline no-underline"
              >
                Open medications
              </Link>
            }
          />
        ) : (
          <ul className="divide-y divide-border list-none p-0 m-0">
            {activeMeds.slice(0, 5).map((med) => {
              const checked = Boolean(checkedIds[med.id]);
              return (
                <li
                  key={med.id}
                  className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0"
                >
                  <Checkbox
                    id={`dash-med-${med.id}`}
                    checked={checked}
                    onChange={() => toggleMed(med.id)}
                    label={
                      <span className={checked ? "line-through text-subtle-foreground" : ""}>
                        {med.name}
                      </span>
                    }
                    description={med.dosage}
                  />
                  {med.frequency && (
                    <Badge variant="neutral" className="shrink-0">
                      {med.frequency}
                    </Badge>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
