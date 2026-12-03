"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { Card, CardContent } from "@/components/ui";

export function AiInsightCard({
  metricsTotal,
  docsTotal,
  unverifiedCount,
}: {
  metricsTotal: number;
  docsTotal: number;
  unverifiedCount: number;
}) {
  const summary =
    docsTotal === 0 && metricsTotal === 0
      ? "Upload a lab report or prescription, then ask the assistant to summarize your results in plain language."
      : unverifiedCount > 0
        ? `You have ${docsTotal} record${docsTotal === 1 ? "" : "s"} and ${metricsTotal} tracked metric${metricsTotal === 1 ? "" : "s"} (${unverifiedCount} awaiting verification). Ask the assistant to explain any values.`
        : `Ask questions across your ${docsTotal} record${docsTotal === 1 ? "" : "s"} and ${metricsTotal} tracked metric${metricsTotal === 1 ? "" : "s"}, grounded in your own data.`;

  return (
    <Card className="border-info/25 bg-info-soft">
      <CardContent className="space-y-3 p-5">
        <div className="flex items-center gap-2 text-sm font-semibold text-info">
          <span
            aria-hidden="true"
            className="flex h-7 w-7 items-center justify-center rounded-[var(--radius-md)] bg-info text-white"
          >
            <Sparkles className="h-3.5 w-3.5" />
          </span>
          <span>AI insight</span>
        </div>

        <p className="text-[13px] leading-5 text-foreground m-0">{summary}</p>

        <Link
          href="/assistant"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-info hover:underline no-underline"
        >
          <span>Ask HealthVault AI</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </CardContent>
    </Card>
  );
}
