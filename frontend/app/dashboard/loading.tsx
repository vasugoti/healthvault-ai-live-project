import AppLayout from "@/components/AppLayout";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <AppLayout>
      <div role="status" className="mx-auto max-w-[1280px] space-y-6 px-4 py-6 lg:px-6">
        <span className="sr-only">Loading dashboard…</span>
        <div aria-hidden="true" className="space-y-6 motion-reduce:[&_*]:animate-none">
          <Skeleton className="h-8 w-48 max-w-full" />
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[0, 1, 2, 3].map((slot) => (
              <Card key={slot} className="space-y-4 p-5">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-8 w-16" />
              </Card>
            ))}
          </div>
          <Skeleton className="h-64 w-full" />
        </div>
      </div>
    </AppLayout>
  );
}
