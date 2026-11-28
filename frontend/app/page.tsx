"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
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
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "var(--surface-page)" }}>
      <div className="animate-fade-in" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "1.125rem" }}>
        <div className="brand-mark" style={{ width: 52, height: 52, borderRadius: 15 }}>
          <ShieldCheck size={26} color="white" strokeWidth={2.3} />
        </div>
        <div className="spinner" aria-label="Loading" />
        <p style={{ color: "var(--text-secondary)", fontSize: "0.8125rem", fontWeight: 500 }}>Loading HealthVault AI…</p>
      </div>
    </div>
  );
}
