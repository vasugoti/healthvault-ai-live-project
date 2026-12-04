"use client";

import { RotateCw } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ErrorPage({ retry }: { retry: () => void }) {
  return (
    <main className="grid min-h-svh place-items-center bg-background px-5">
      <div className="hv-status-card max-w-md text-center">
        <h1 className="text-2xl font-semibold text-foreground">This page couldn’t load</h1>
        <p className="mt-2 text-sm text-muted-foreground">Try loading the page again.</p>
        <Button type="button" className="mt-6" onClick={() => retry()}>
          <RotateCw size={16} aria-hidden="true" /> Try again
        </Button>
      </div>
    </main>
  );
}
