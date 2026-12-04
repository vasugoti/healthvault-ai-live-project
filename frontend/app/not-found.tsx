import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export const metadata = { title: "Page not found | HealthVault AI" };

export default function NotFound() {
  return (
    <main className="grid min-h-svh place-items-center bg-background px-5">
      <div className="hv-status-card max-w-md text-center">
        <p className="font-mono text-5xl font-semibold text-primary">404</p>
        <h1 className="mt-4 text-2xl font-semibold text-foreground">Page not found</h1>
        <p className="mt-2 text-sm text-muted-foreground">Check the address or return to your dashboard.</p>
        <Link href="/dashboard" className={buttonVariants({ className: "mt-6" })}>Back to dashboard</Link>
      </div>
    </main>
  );
}
