"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { Spinner } from "@/components/ui/spinner";
import { ShieldCheck } from "lucide-react";

export default function HomePage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading) {
      if (user) {
        router.replace("/dashboard");
      } else {
        router.replace("/auth/login");
      }
    }
  }, [user, isLoading, router]);

  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "var(--background)" }}>
      <div className="animate-[fadeIn_200ms_var(--ease-out)_forwards]" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "1.125rem" }}>
        <div className="flex shrink-0 items-center justify-center bg-linear-to-br from-primary to-primary-hover text-primary-foreground shadow-md" style={{ width: 52, height: 52, borderRadius: 15 }}>
          <ShieldCheck size={26} color="currentColor" strokeWidth={2.3} />
        </div>
        <Spinner />
        <p style={{ color: "var(--muted-foreground)", fontSize: "0.8125rem", fontWeight: 500 }}>Loading HealthVault AI…</p>
      </div>
    </div>
  );
}
