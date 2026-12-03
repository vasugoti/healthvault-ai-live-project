"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Activity,
  Bell,
  Clock,
  FileText,
  HelpCircle,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Monitor,
  Moon,
  MoreHorizontal,
  PanelLeftClose,
  PanelLeftOpen,
  Pill,
  Settings,
  ShieldCheck,
  Sun,
  Upload,
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useTheme } from "@/components/ThemeProvider";
import {
  Avatar,
  AvatarFallback,
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  buttonVariants,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  Separator,
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  Tooltip,
} from "@/components/ui";

const SIDEBAR_STORAGE_KEY = "hv_sidebar_collapsed";

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const OVERVIEW_NAV: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/records", label: "Records", icon: FileText },
  { href: "/metrics", label: "Health Metrics", icon: Activity },
  { href: "/timeline", label: "Timeline", icon: Clock },
];

const CARE_NAV: NavItem[] = [
  { href: "/medications", label: "Medications", icon: Pill },
  { href: "/reminders", label: "Reminders", icon: Bell },
  { href: "/assistant", label: "AI Assistant", icon: MessageSquare },
];

const BOTTOM_NAV: NavItem[] = [
  { href: "/help", label: "Help & Support", icon: HelpCircle },
  { href: "/settings", label: "Settings", icon: Settings },
];

const EXTRA_ROUTE_LABELS: { prefix: string; label: string }[] = [
  { prefix: "/records/", label: "Record details" },
  { prefix: "/metrics/", label: "Metric details" },
  { prefix: "/search", label: "Search" },
];

const MOBILE_TABS: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/records", label: "Records", icon: FileText },
  { href: "/metrics", label: "Metrics", icon: Activity },
  { href: "/assistant", label: "Assistant", icon: MessageSquare },
];

function isRouteActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(href + "/");
}

function getPageTitle(pathname: string): string {
  const all = [...OVERVIEW_NAV, ...CARE_NAV, ...BOTTOM_NAV];
  const exact = all.find((item) => pathname === item.href);
  if (exact) return exact.label;
  const extra = EXTRA_ROUTE_LABELS.find((r) => pathname.startsWith(r.prefix));
  if (extra) return extra.label;
  const prefix = all.find((item) => isRouteActive(pathname, item.href));
  return prefix?.label || "HealthVault";
}

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const { theme, setTheme } = useTheme();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(SIDEBAR_STORAGE_KEY);
      if (saved === "true") setCollapsed(true);
    } catch {
      // Ignore storage errors
    }
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const toggleCollapsed = () => {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(SIDEBAR_STORAGE_KEY, String(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  const handleLogout = () => {
    logout();
    router.push("/auth/login");
  };

  const initials =
    (user?.full_name || "U")
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((p: string) => p[0]?.toUpperCase())
      .join("") || "U";

  const pageTitle = getPageTitle(pathname);

  const renderNavLink = (
    item: NavItem,
    isCollapsed: boolean,
    onNavigate?: () => void
  ) => {
    const active = isRouteActive(pathname, item.href);
    const Icon = item.icon;

    const linkEl = (
      <Link
        key={item.href}
        href={item.href}
        onClick={onNavigate}
        aria-current={active ? "page" : undefined}
        aria-label={isCollapsed ? item.label : undefined}
        className={cn(
          "relative flex min-h-10 items-center gap-3 rounded-[var(--radius-md)] px-3 py-2 text-sm font-medium transition-colors duration-150 no-underline",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface",
          isCollapsed && "justify-center px-0",
          active
            ? "bg-primary-soft text-primary"
            : "text-muted-foreground hover:bg-surface-2 hover:text-foreground"
        )}
      >
        {active && (
          <span
            aria-hidden="true"
            className="absolute left-0 top-1.5 bottom-1.5 w-[2px] rounded-r-full bg-primary"
          />
        )}
        <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
        {!isCollapsed && <span className="truncate">{item.label}</span>}
      </Link>
    );

    if (isCollapsed) {
      return (
        <Tooltip key={item.href} content={item.label} position="right">
          {linkEl}
        </Tooltip>
      );
    }

    return linkEl;
  };

  const renderAccountMenu = (isCollapsed: boolean, alignUp = true) => (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label="Account menu"
        className={cn(
          "flex w-full min-h-11 items-center gap-2.5 rounded-[var(--radius-md)] border border-transparent p-1.5 text-left transition-colors duration-150 bg-transparent",
          "hover:bg-surface-2 hover:border-border",
          isCollapsed && "justify-center px-1"
        )}
      >
        <Avatar size="default">
          <AvatarFallback className="bg-primary-soft text-primary text-xs font-semibold">
            {initials}
          </AvatarFallback>
        </Avatar>
        {!isCollapsed && (
          <div className="min-w-0 flex-1">
            <div className="truncate text-[13px] font-medium text-foreground">
              {user?.full_name || "Account"}
            </div>
            <div className="truncate text-xs text-subtle-foreground">
              {user?.email || ""}
            </div>
          </div>
        )}
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="left"
        className={cn(
          "w-56",
          alignUp && "bottom-full top-auto mb-2 mt-0"
        )}
      >
        <DropdownMenuLabel className="truncate">
          {user?.full_name || "Account"}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => router.push("/settings")}>
          <Settings className="h-4 w-4" aria-hidden="true" />
          <span>Settings</span>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuLabel>Theme</DropdownMenuLabel>
        <DropdownMenuItem
          onClick={() => setTheme("light")}
          className={cn(theme === "light" && "bg-primary-soft text-primary")}
        >
          <Sun className="h-4 w-4" aria-hidden="true" />
          <span>Light</span>
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() => setTheme("dark")}
          className={cn(theme === "dark" && "bg-primary-soft text-primary")}
        >
          <Moon className="h-4 w-4" aria-hidden="true" />
          <span>Dark</span>
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() => setTheme("system")}
          className={cn(theme === "system" && "bg-primary-soft text-primary")}
        >
          <Monitor className="h-4 w-4" aria-hidden="true" />
          <span>System</span>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onClick={handleLogout}>
          <LogOut className="h-4 w-4" aria-hidden="true" />
          <span>Sign out</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <a
        href="#content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-[var(--radius-md)] focus:bg-primary focus:px-3 focus:py-2 focus:text-sm focus:font-medium focus:text-primary-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
      >
        Skip to content
      </a>

      {/* Desktop Sidebar */}
      <aside
        aria-label="Sidebar"
        className={cn(
          "hidden lg:flex lg:flex-col lg:shrink-0 lg:sticky lg:top-0 lg:h-screen border-r border-border bg-surface transition-[width] duration-200",
          collapsed ? "w-[72px]" : "w-[256px]"
        )}
      >
        {/* Logo + Collapse Toggle */}
        <div
          className={cn(
            "flex h-16 shrink-0 items-center border-b border-border px-3",
            collapsed ? "justify-center" : "justify-between px-4"
          )}
        >
          {!collapsed && (
            <Link
              href="/dashboard"
              className="flex items-center gap-2.5 text-foreground no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-[var(--radius-md)]"
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[var(--radius-md)] bg-primary text-primary-foreground">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="text-sm font-semibold tracking-tight">
                HealthVault <span className="text-primary">AI</span>
              </span>
            </Link>
          )}
          <button
            type="button"
            onClick={toggleCollapsed}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-md)] border-0 bg-transparent text-muted-foreground transition-colors hover:bg-surface-2 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
          >
            {collapsed ? (
              <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
            ) : (
              <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>

        {/* Navigation Groups */}
        <nav
          aria-label="Main navigation"
          className="flex flex-1 flex-col gap-5 overflow-y-auto px-3 py-4"
        >
          <div className="space-y-1">
            {!collapsed && (
              <div className="px-3 pb-1 text-xs font-medium text-subtle-foreground">
                Overview
              </div>
            )}
            {OVERVIEW_NAV.map((item) => renderNavLink(item, collapsed))}
          </div>

          <div className="space-y-1">
            {!collapsed && (
              <div className="px-3 pb-1 text-xs font-medium text-subtle-foreground">
                Care
              </div>
            )}
            {CARE_NAV.map((item) => renderNavLink(item, collapsed))}
          </div>
        </nav>

        {/* Bottom Navigation + Account */}
        <div className="mt-auto space-y-2 border-t border-border p-3">
          <div className="space-y-1">
            {BOTTOM_NAV.map((item) => renderNavLink(item, collapsed))}
          </div>
          <Separator />
          {renderAccountMenu(collapsed, true)}
        </div>
      </aside>

      {/* Mobile Navigation Sheet */}
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="w-[280px] p-0 sm:max-w-[280px]">
          <SheetHeader className="h-16 justify-center border-b border-border px-4 py-0">
            <SheetTitle className="flex items-center gap-2.5 text-sm font-semibold">
              <span className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-md)] bg-primary text-primary-foreground">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              </span>
              <span>
                HealthVault <span className="text-primary">AI</span>
              </span>
            </SheetTitle>
          </SheetHeader>

          <nav
            aria-label="Mobile drawer navigation"
            className="flex flex-1 flex-col gap-5 overflow-y-auto px-3 py-4"
          >
            <div className="space-y-1">
              <div className="px-3 pb-1 text-xs font-medium text-subtle-foreground">
                Overview
              </div>
              {OVERVIEW_NAV.map((item) =>
                renderNavLink(item, false, () => setMobileOpen(false))
              )}
            </div>

            <div className="space-y-1">
              <div className="px-3 pb-1 text-xs font-medium text-subtle-foreground">
                Care
              </div>
              {CARE_NAV.map((item) =>
                renderNavLink(item, false, () => setMobileOpen(false))
              )}
            </div>

            <div className="mt-auto space-y-2 border-t border-border pt-3">
              <div className="space-y-1">
                {BOTTOM_NAV.map((item) =>
                  renderNavLink(item, false, () => setMobileOpen(false))
                )}
              </div>
              <Separator />
              {renderAccountMenu(false, true)}
            </div>
          </nav>
        </SheetContent>
      </Sheet>

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-border bg-surface px-4 lg:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-md)] border border-border bg-surface text-foreground transition-colors hover:bg-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:hidden cursor-pointer"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>

            <div className="min-w-0">
              <Breadcrumb className="hidden sm:block">
                <BreadcrumbList>
                  <BreadcrumbItem>
                    <BreadcrumbLink asChild>
                      <Link href="/dashboard" className="no-underline">
                        HealthVault AI
                      </Link>
                    </BreadcrumbLink>
                  </BreadcrumbItem>
                  <BreadcrumbSeparator />
                  <BreadcrumbItem>
                    <BreadcrumbPage className="font-medium">
                      {pageTitle}
                    </BreadcrumbPage>
                  </BreadcrumbItem>
                </BreadcrumbList>
              </Breadcrumb>
              <span className="truncate text-sm font-semibold text-foreground sm:hidden">
                {pageTitle}
              </span>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <ThemeToggle variant="icon" />

            <Link
              href="/records"
              className={cn(
                buttonVariants({ variant: "primary", size: "sm" }),
                "min-h-10 gap-1.5 no-underline"
              )}
            >
              <Upload className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Upload record</span>
              <span className="sm:hidden">Upload</span>
            </Link>

            <div className="lg:hidden">
              <DropdownMenu>
                <DropdownMenuTrigger
                  aria-label="Account menu"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border bg-surface p-0"
                >
                  <Avatar size="default">
                    <AvatarFallback className="bg-primary-soft text-primary text-xs font-semibold">
                      {initials}
                    </AvatarFallback>
                  </Avatar>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="right" className="w-52">
                  <DropdownMenuLabel className="truncate">
                    {user?.full_name || "Account"}
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => router.push("/settings")}>
                    <Settings className="h-4 w-4" aria-hidden="true" />
                    <span>Settings</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => router.push("/help")}>
                    <HelpCircle className="h-4 w-4" aria-hidden="true" />
                    <span>Help & Support</span>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem variant="destructive" onClick={handleLogout}>
                    <LogOut className="h-4 w-4" aria-hidden="true" />
                    <span>Sign out</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </header>

        <main id="content" className="flex-1 min-w-0 pb-20 lg:pb-0">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Tab Bar */}
      <nav
        aria-label="Mobile bottom navigation"
        className="fixed inset-x-0 bottom-0 z-30 flex h-16 items-center justify-around border-t border-border bg-surface px-1 lg:hidden"
      >
        {MOBILE_TABS.map(({ href, label, icon: Icon }) => {
          const active = isRouteActive(pathname, href);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex min-h-11 min-w-[56px] flex-col items-center justify-center gap-0.5 rounded-[var(--radius-md)] px-2 py-1 text-[11px] font-medium no-underline transition-colors",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                active ? "text-primary" : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              <span>{label}</span>
            </Link>
          );
        })}
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          aria-label="More navigation options"
          className="flex min-h-11 min-w-[56px] flex-col items-center justify-center gap-0.5 rounded-[var(--radius-md)] border-0 bg-transparent px-2 py-1 text-[11px] font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
        >
          <MoreHorizontal className="h-4 w-4" aria-hidden="true" />
          <span>More</span>
        </button>
      </nav>
    </div>
  );
}
