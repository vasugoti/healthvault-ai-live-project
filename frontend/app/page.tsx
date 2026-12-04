"use client";

import { useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Activity, ArrowRight, CalendarDays, Files } from "lucide-react";
import { BrandMark } from "@/components/AuthAside";
import { ThemeToggle } from "@/components/ThemeToggle";
import { buttonVariants } from "@/components/ui/button";
import { useAuth } from "@/lib/auth-context";
import dashboardPreview from "@/screenshots/healthvault-dashboard-desktop.png";

const features = [
  { icon: Files, title: "Medical records", description: "Keep lab reports, prescriptions, and scans together. Open the original document whenever you need it." },
  { icon: Activity, title: "Health trends", description: "Follow a measurement over time and compare readings from different reports." },
  { icon: CalendarDays, title: "Medications and reminders", description: "Review your medications and keep track of upcoming doses and appointments." },
];

export default function HomePage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  useEffect(() => {
    if (user) router.replace("/dashboard");
  }, [user, router]);

  return (
    <>
      <header className="hv-nav">
        <BrandMark />
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Link href={user ? "/dashboard" : "/auth/login"} className="hv-nav-link">{user ? "Dashboard" : "Sign in"}</Link>
        </div>
      </header>
      <main className="hv-home">
        <section className="hv-home-hero" aria-labelledby="home-title">
          <div className="hv-home-intro">
            <h1 id="home-title">Your health records, <em>in one place.</em></h1>
            <p>Bring your reports, readings, and medications together. See what’s changed since your last visit and find the record behind each result.</p>
            {!isLoading && <Link href={user ? "/dashboard" : "/auth/signup"} className={buttonVariants({ size: "lg", className: "no-underline" })}>
              {user ? "Open dashboard" : "Create an account"} <ArrowRight size={17} aria-hidden="true" />
            </Link>}
          </div>
          <figure className="hv-home-preview">
            <Image src={dashboardPreview} alt="Example dashboard showing a trend chart, record types, and recent reports" sizes="(min-width: 900px) 58vw, 100vw" priority />
            <figcaption>Dashboard preview · Example data</figcaption>
          </figure>
        </section>
        <section className="hv-home-features" aria-label="What you can do in HealthVault">
          {features.map(({ icon: Icon, title, description }) => (
            <article key={title}>
              <span className="hv-icon"><Icon size={22} aria-hidden="true" /></span>
              <h2>{title}</h2><p>{description}</p>
            </article>
          ))}
        </section>
      </main>
    </>
  );
}
