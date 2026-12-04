"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ChevronDown, Menu, ShieldCheck } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { ThemeToggle } from "@/components/ThemeToggle";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger, Sheet, SheetContent, SheetTitle } from "@/components/ui";
import { cn } from "@/lib/utils";

const primary = [["Dashboard", "/dashboard"], ["Records", "/records"], ["Health metrics", "/metrics"], ["Timeline", "/timeline"], ["AI Assistant", "/assistant"]];
const care = [["Medications", "/medications"], ["Reminders", "/reminders"]];
const account = [["Search", "/search"], ["Settings", "/settings"], ["Help & Support", "/help"]];

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const active = (href: string) => pathname === href || pathname.startsWith(href + "/");
  const navClass = (current: boolean) => cn("hv-nav-link", current && "hv-nav-current");
  const link = ([label, href]: string[]) => (
    <Link key={href} href={href} aria-current={active(href) ? "page" : undefined} className={navClass(active(href))} onClick={() => setOpen(false)}>{label}</Link>
  );
  const menuItems = (items: string[][]) => items.map(([label, href]) => <DropdownMenuItem key={href} onClick={() => router.push(href)}>{label}</DropdownMenuItem>);
  const initials = user?.full_name?.trim().split(/\s+/).slice(0, 2).map(word => word[0]).join("").toUpperCase() || "U";
  return (
    <>
      <a href="#content" className="sr-only focus:not-sr-only focus:fixed focus:z-50 focus:bg-surface">Skip to content</a>
      <header className="hv-nav">
        <Link href="/dashboard" className="hv-brand"><span><ShieldCheck size={23} aria-hidden="true" /></span>HealthVault AI</Link>
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main navigation">
          {primary.map(link)}
          <DropdownMenu>
            <DropdownMenuTrigger className={navClass(care.some(([, href]) => active(href)))}>Care <ChevronDown size={14} /></DropdownMenuTrigger>
            <DropdownMenuContent>{menuItems(care)}</DropdownMenuContent>
          </DropdownMenu>
        </nav>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <DropdownMenu>
            <DropdownMenuTrigger aria-label="Account menu" className="hv-account">{initials}</DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuLabel>{user?.full_name || "Account"}</DropdownMenuLabel>
              {menuItems(account)}<DropdownMenuSeparator />
              <DropdownMenuItem variant="destructive" onClick={() => { logout(); router.push("/auth/login"); }}>Sign out</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <button type="button" className="hv-menu lg:hidden" aria-label="Open navigation" aria-expanded={open} onClick={() => setOpen(true)}><Menu size={20} /></button>
        </div>
      </header>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="right" className="overflow-auto p-5">
          <SheetTitle>Navigation</SheetTitle>
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">{[...primary, ...care, ...account].map(link)}</nav>
        </SheetContent>
      </Sheet>
      <main id="content" className={pathname === "/dashboard" ? undefined : "hv-workspace"}>{children}</main>
    </>
  );
}
