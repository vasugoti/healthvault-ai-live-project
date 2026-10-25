"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import {
  LayoutDashboard, FileText, Activity, Pill, Clock, MessageSquare,
  Settings, Search, LogOut, ShieldCheck, Bell, HelpCircle, Menu, X
} from "lucide-react";
import { useState, useEffect } from "react";

const NAV_ITEMS = [
  { href: "/dashboard",   label: "Dashboard",       icon: LayoutDashboard },
  { href: "/records",     label: "Health Records",   icon: FileText },
  { href: "/metrics",     label: "Health Metrics",   icon: Activity },
  { href: "/medications", label: "Medications",     icon: Pill },
  { href: "/reminders",   label: "Reminders",       icon: Bell },
  { href: "/timeline",    label: "Timeline",         icon: Clock },
  { href: "/assistant",   label: "AI Assistant",     icon: MessageSquare },
];

const BOTTOM_NAV = [
  { href: "/help",       label: "Help & Support",   icon: HelpCircle },
  { href: "/settings",   label: "Settings",         icon: Settings },
];

const MOBILE_TABS = [
  { href: "/dashboard",   label: "Dashboard",  icon: LayoutDashboard },
  { href: "/records",     label: "Records",    icon: FileText },
  { href: "/metrics",     label: "Metrics",    icon: Activity },
  { href: "/medications", label: "Meds",       icon: Pill },
];

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  // Close drawer on path change
  useEffect(() => {
    setMobileDrawerOpen(false);
  }, [pathname]);

  // Lock body scroll when mobile drawer is open
  useEffect(() => {
    if (mobileDrawerOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileDrawerOpen]);

  const handleLogout = () => {
    logout();
    router.push("/auth/login");
  };

  const isCurrentActive = (href: string) => {
    return pathname === href || pathname.startsWith(href + "/");
  };

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "var(--surface-page)", flexDirection: "column" }}>
      {/* Mobile Top Header (<= 768px) */}
      <header
        className="mobile-only"
        style={{
          position: "sticky",
          top: 0,
          left: 0,
          right: 0,
          height: "56px",
          backgroundColor: "#ffffff",
          borderBottom: "1px solid var(--border-color)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 1rem",
          zIndex: 80,
          boxShadow: "0 1px 2px rgba(0,0,0,0.03)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
          <button
            onClick={() => setMobileDrawerOpen(true)}
            aria-label="Open navigation menu"
            style={{
              background: "none",
              border: "none",
              padding: "0.4rem",
              borderRadius: "8px",
              color: "var(--text-primary)",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Menu size={22} />
          </button>

          <Link href="/dashboard" style={{ textDecoration: "none", display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <div style={{
              width: "28px", height: "28px", borderRadius: "7px",
              background: "linear-gradient(135deg, #1d74e8, #5aaeff)",
              display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
            }}>
              <ShieldCheck size={16} color="white" strokeWidth={2.5} />
            </div>
            <span style={{ fontSize: "0.95rem", fontWeight: 700, color: "var(--text-primary)" }}>
              HealthVault <span style={{ color: "var(--color-brand-600)", fontSize: "0.75rem" }}>AI</span>
            </span>
          </Link>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <Link href="/search" style={{ textDecoration: "none" }}>
            <div style={{
              width: "34px", height: "34px", borderRadius: "8px",
              display: "flex", alignItems: "center", justifyContent: "center",
              color: "var(--text-secondary)", background: "var(--color-neutral-100)",
            }}>
              <Search size={16} />
            </div>
          </Link>
          <div style={{
            width: "30px", height: "30px", borderRadius: "50%",
            background: "linear-gradient(135deg, var(--color-brand-500), var(--color-brand-700))",
            display: "flex", alignItems: "center", justifyContent: "center",
            color: "white", fontSize: "0.75rem", fontWeight: 700,
          }}>
            {user?.full_name?.charAt(0)?.toUpperCase() || "U"}
          </div>
        </div>
      </header>

      {/* Main Container Layout */}
      <div style={{ display: "flex", flex: 1, minHeight: "calc(100vh - 56px)" }}>
        {/* Desktop Sidebar (>= 769px) */}
        <aside className="sidebar desktop-only">
          <div className="sidebar-logo">
            <Link href="/dashboard" style={{ textDecoration: "none", display: "flex", alignItems: "center", gap: "0.625rem" }}>
              <div style={{
                width: "32px", height: "32px", borderRadius: "8px",
                background: "linear-gradient(135deg, #1d74e8, #5aaeff)",
                display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
              }}>
                <ShieldCheck size={18} color="white" strokeWidth={2.5} />
              </div>
              <div>
                <div style={{ fontSize: "0.9rem", fontWeight: 700, color: "var(--text-primary)", lineHeight: 1.2 }}>
                  HealthVault
                </div>
                <div style={{ fontSize: "0.65rem", color: "var(--color-brand-600)", fontWeight: 600, letterSpacing: "0.05em", textTransform: "uppercase" }}>
                  AI
                </div>
              </div>
            </Link>
          </div>

          {/* Search */}
          <div style={{ padding: "0 0.75rem 0.75rem" }}>
            <Link href="/search" style={{ textDecoration: "none" }}>
              <button className="nav-item" style={{ borderRadius: "8px", background: "var(--color-neutral-50)" }}>
                <Search size={16} />
                <span style={{ color: "var(--text-muted)", fontWeight: 400 }}>Search...</span>
              </button>
            </Link>
          </div>

          {/* Main Nav */}
          <nav style={{ flex: 1 }}>
            {NAV_ITEMS.map(({ href, label, icon: Icon }) => (
              <Link key={href} href={href} style={{ textDecoration: "none" }}>
                <button
                  className={`nav-item ${isCurrentActive(href) ? "active" : ""}`}
                >
                  <Icon size={17} className="nav-icon" />
                  {label}
                </button>
              </Link>
            ))}
          </nav>

          {/* Bottom Nav */}
          <div style={{ borderTop: "1px solid var(--border-color)", paddingTop: "0.75rem" }}>
            {BOTTOM_NAV.map(({ href, label, icon: Icon }) => (
              <Link key={href} href={href} style={{ textDecoration: "none" }}>
                <button className={`nav-item ${pathname === href ? "active" : ""}`}>
                  <Icon size={17} className="nav-icon" />
                  {label}
                </button>
              </Link>
            ))}

            {/* User info + logout */}
            <div style={{ padding: "0.75rem 1.25rem 0.5rem", borderTop: "1px solid var(--color-neutral-100)", marginTop: "0.5rem" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.625rem", marginBottom: "0.75rem" }}>
                <div style={{
                  width: "32px", height: "32px", borderRadius: "50%",
                  background: "linear-gradient(135deg, var(--color-brand-500), var(--color-brand-700))",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  color: "white", fontSize: "0.8rem", fontWeight: 600, flexShrink: 0,
                }}>
                  {user?.full_name?.charAt(0)?.toUpperCase() || "U"}
                </div>
                <div style={{ overflow: "hidden" }}>
                  <div style={{ fontSize: "0.8rem", fontWeight: 600, color: "var(--text-primary)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                    {user?.full_name}
                  </div>
                  <div style={{ fontSize: "0.7rem", color: "var(--text-muted)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                    {user?.email}
                  </div>
                </div>
              </div>
              <button
                className="btn btn-ghost btn-sm"
                onClick={handleLogout}
                style={{ width: "100%", justifyContent: "flex-start", color: "var(--text-secondary)" }}
              >
                <LogOut size={14} />
                Sign out
              </button>
            </div>
          </div>
        </aside>

        {/* Main content */}
        <main
          style={{
            flex: 1,
            overflowX: "hidden",
            overflowY: "auto",
            minWidth: 0,
            paddingBottom: "70px", // Accommodates mobile bottom navigation
          }}
        >
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation Bar (<= 768px) */}
      <nav className="mobile-bottom-nav mobile-only">
        {MOBILE_TABS.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={`mobile-nav-btn ${isCurrentActive(href) ? "active" : ""}`}
          >
            <Icon size={20} />
            <span>{label}</span>
          </Link>
        ))}

        {/* More / Menu Button */}
        <button
          className={`mobile-nav-btn ${mobileDrawerOpen ? "active" : ""}`}
          onClick={() => setMobileDrawerOpen(true)}
          type="button"
        >
          <Menu size={20} />
          <span>More</span>
        </button>
      </nav>

      {/* Slide-over Mobile Navigation Drawer */}
      {mobileDrawerOpen && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 1000,
            display: "flex",
          }}
        >
          {/* Backdrop */}
          <div
            onClick={() => setMobileDrawerOpen(false)}
            style={{
              position: "fixed",
              inset: 0,
              backgroundColor: "rgba(15, 23, 42, 0.6)",
              backdropFilter: "blur(4px)",
              transition: "opacity 0.2s ease",
            }}
          />

          {/* Drawer Content */}
          <div
            style={{
              position: "relative",
              width: "82%",
              maxWidth: "320px",
              height: "100%",
              backgroundColor: "#ffffff",
              boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.2)",
              display: "flex",
              flexDirection: "column",
              zIndex: 1001,
              overflowY: "auto",
            }}
          >
            {/* Drawer Header */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "1rem 1.25rem",
                borderBottom: "1px solid var(--border-color)",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "0.625rem" }}>
                <div style={{
                  width: "32px", height: "32px", borderRadius: "8px",
                  background: "linear-gradient(135deg, #1d74e8, #5aaeff)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                }}>
                  <ShieldCheck size={18} color="white" strokeWidth={2.5} />
                </div>
                <div>
                  <div style={{ fontSize: "0.95rem", fontWeight: 700, color: "var(--text-primary)" }}>
                    HealthVault AI
                  </div>
                  <div style={{ fontSize: "0.65rem", color: "var(--color-brand-600)", fontWeight: 600 }}>
                    Personal Health Intelligence
                  </div>
                </div>
              </div>
              <button
                onClick={() => setMobileDrawerOpen(false)}
                aria-label="Close menu"
                style={{
                  background: "none",
                  border: "none",
                  padding: "0.35rem",
                  borderRadius: "6px",
                  color: "var(--text-secondary)",
                  cursor: "pointer",
                }}
              >
                <X size={20} />
              </button>
            </div>

            {/* User Profile Card */}
            <div
              style={{
                padding: "1rem 1.25rem",
                background: "var(--color-neutral-50)",
                borderBottom: "1px solid var(--border-color)",
                display: "flex",
                alignItems: "center",
                gap: "0.75rem",
              }}
            >
              <div style={{
                width: "38px", height: "38px", borderRadius: "50%",
                background: "linear-gradient(135deg, var(--color-brand-500), var(--color-brand-700))",
                display: "flex", alignItems: "center", justifyContent: "center",
                color: "white", fontSize: "0.9rem", fontWeight: 700, flexShrink: 0,
              }}>
                {user?.full_name?.charAt(0)?.toUpperCase() || "U"}
              </div>
              <div style={{ overflow: "hidden" }}>
                <div style={{ fontSize: "0.85rem", fontWeight: 700, color: "var(--text-primary)", textOverflow: "ellipsis", overflow: "hidden", whiteSpace: "nowrap" }}>
                  {user?.full_name}
                </div>
                <div style={{ fontSize: "0.725rem", color: "var(--text-muted)", textOverflow: "ellipsis", overflow: "hidden", whiteSpace: "nowrap" }}>
                  {user?.email}
                </div>
              </div>
            </div>

            {/* Quick Search */}
            <div style={{ padding: "0.75rem 1rem 0.25rem" }}>
              <Link href="/search" onClick={() => setMobileDrawerOpen(false)} style={{ textDecoration: "none" }}>
                <button
                  className="nav-item"
                  style={{
                    borderRadius: "8px",
                    background: "var(--color-neutral-100)",
                    padding: "0.5rem 0.85rem",
                  }}
                >
                  <Search size={16} />
                  <span style={{ color: "var(--text-muted)", fontSize: "0.85rem" }}>Search reports & metrics...</span>
                </button>
              </Link>
            </div>

            {/* Navigation List */}
            <div style={{ flex: 1, padding: "0.5rem 0" }}>
              <div style={{ padding: "0.35rem 1.25rem", fontSize: "0.7rem", fontWeight: 700, textTransform: "uppercase", color: "var(--text-muted)", letterSpacing: "0.05em" }}>
                Menu
              </div>
              {NAV_ITEMS.map(({ href, label, icon: Icon }) => (
                <Link
                  key={href}
                  href={href}
                  onClick={() => setMobileDrawerOpen(false)}
                  style={{ textDecoration: "none" }}
                >
                  <button
                    className={`nav-item ${isCurrentActive(href) ? "active" : ""}`}
                    style={{ padding: "0.75rem 1.25rem" }}
                  >
                    <Icon size={18} className="nav-icon" />
                    <span>{label}</span>
                  </button>
                </Link>
              ))}

              <div style={{ borderTop: "1px solid var(--border-color)", margin: "0.75rem 0 0.5rem" }} />

              <div style={{ padding: "0.35rem 1.25rem", fontSize: "0.7rem", fontWeight: 700, textTransform: "uppercase", color: "var(--text-muted)", letterSpacing: "0.05em" }}>
                Account & Preferences
              </div>
              {BOTTOM_NAV.map(({ href, label, icon: Icon }) => (
                <Link
                  key={href}
                  href={href}
                  onClick={() => setMobileDrawerOpen(false)}
                  style={{ textDecoration: "none" }}
                >
                  <button
                    className={`nav-item ${pathname === href ? "active" : ""}`}
                    style={{ padding: "0.75rem 1.25rem" }}
                  >
                    <Icon size={18} className="nav-icon" />
                    <span>{label}</span>
                  </button>
                </Link>
              ))}
            </div>

            {/* Drawer Footer Logout */}
            <div
              style={{
                padding: "1rem 1.25rem",
                borderTop: "1px solid var(--border-color)",
                background: "var(--color-neutral-50)",
              }}
            >
              <button
                className="btn btn-danger"
                onClick={handleLogout}
                style={{ width: "100%", justifyContent: "center" }}
              >
                <LogOut size={16} />
                Sign out
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
