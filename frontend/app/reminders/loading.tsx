import AppLayout from "@/components/AppLayout";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <AppLayout>
      <div role="status" className="mx-auto max-w-5xl space-y-6 px-4 py-6 lg:px-6">
        <span className="sr-only">Loading reminders…</span>
        <div aria-hidden="true" className="space-y-6 motion-reduce:[&_*]:animate-none">
          <Skeleton className="h-8 w-48 max-w-full" />
          <div className="grid gap-4 sm:grid-cols-3">
            {[0, 1, 2].map((slot) => (
              <Card key={slot} className="space-y-4 p-5">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-7 w-14" />
              </Card>
            ))}
          </div>
          <Card className="space-y-4 p-5">
            {[0, 1, 2].map((row) => (
              <div key={row} className="flex items-center justify-between gap-4 border-b border-border py-3 last:border-0">
                <Skeleton className="h-4 w-2/5" />
                <Skeleton className="h-4 w-1/5" />
              </div>
            ))}
          </Card>
        </div>
      </div>
    </AppLayout>
  );
}
