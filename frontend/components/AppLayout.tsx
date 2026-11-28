"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import {
  LayoutDashboard, FileText, Activity, Pill, Clock, MessageSquare,
  Settings, Search, LogOut, ShieldCheck, Bell, HelpCircle, Menu, X, ChevronDown,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";

const NAV_ITEMS = [
  { href: "/dashboard",   label: "Dashboard",      icon: LayoutDashboard },
  { href: "/records",     label: "Health Records", icon: FileText },
  { href: "/metrics",     label: "Health Metrics", icon: Activity },
  { href: "/medications", label: "Medications",    icon: Pill },
  { href: "/reminders",   label: "Reminders",      icon: Bell },
  { href: "/timeline",    label: "Timeline",       icon: Clock },
  { href: "/assistant",   label: "AI Assistant",   icon: MessageSquare },
];

const BOTTOM_NAV = [
  { href: "/help",     label: "Help & Support", icon: HelpCircle },
  { href: "/settings", label: "Settings",       icon: Settings },
];

const ALL_NAV = [...NAV_ITEMS, ...BOTTOM_NAV];

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(href + "/");
}

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const [navOpen, setNavOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [query, setQuery] = useState("");
  const menuRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const current = ALL_NAV.find((n) => isActive(pathname, n.href));
  const initials = (user?.full_name || "U")
    .split(" ").filter(Boolean).slice(0, 2).map((p: string) => p[0]?.toUpperCase()).join("") || "U";

  // Close the mobile drawer whenever the route changes
  useEffect(() => { setNavOpen(false); setMenuOpen(false); }, [pathname]);

  // Close user menu on outside click / Escape; "/" focuses search
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { setMenuOpen(false); setNavOpen(false); }
      const tag = (e.target as HTMLElement)?.tagName;
      if (e.key === "/" && tag !== "INPUT" && tag !== "TEXTAREA" && tag !== "SELECT") {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  // Lock body scroll while the mobile drawer is open
  useEffect(() => {
    document.body.style.overflow = navOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [navOpen]);

  const handleLogout = () => {
    logout();
    router.push("/auth/login");
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    router.push(q ? `/records?q=${encodeURIComponent(q)}` : "/records");
    window.dispatchEvent(new CustomEvent("hv-search", { detail: q }));
  };

  return (
    <div className="app-shell">
      {navOpen && <div className="sidebar-backdrop" onClick={() => setNavOpen(false)} aria-hidden />}

      {/* Sidebar */}
      <aside className={`sidebar ${navOpen ? "open" : ""}`} aria-label="Main navigation">
        <div className="sidebar-logo">
          <Link href="/dashboard" className="brand">
            <div className="brand-mark">
              <ShieldCheck size={18} color="white" strokeWidth={2.4} />
            </div>
            <div>
              <div className="brand-name">HealthVault</div>
              <div className="brand-tag">AI · Health Records</div>
            </div>
          </Link>
          <button className="icon-btn menu-toggle" onClick={() => setNavOpen(false)} aria-label="Close menu">
            <X size={18} />
          </button>
        </div>

        <nav className="nav-section" style={{ flex: 1 }}>
          <div className="nav-section-label">Workspace</div>
          {NAV_ITEMS.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={`nav-item ${isActive(pathname, href) ? "active" : ""}`}
              aria-current={isActive(pathname, href) ? "page" : undefined}
            >
              <Icon size={18} className="nav-icon" />
              {label}
            </Link>
          ))}

          <div className="nav-section-label" style={{ marginTop: "1.25rem" }}>Account</div>
          {BOTTOM_NAV.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={`nav-item ${isActive(pathname, href) ? "active" : ""}`}
              aria-current={isActive(pathname, href) ? "page" : undefined}
            >
              <Icon size={18} className="nav-icon" />
              {label}
            </Link>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="user-chip">
            <div className="avatar">{initials}</div>
            <div style={{ overflow: "hidden", flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: "0.8125rem", fontWeight: 600, color: "var(--text-primary)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                {user?.full_name}
              </div>
              <div style={{ fontSize: "0.7rem", color: "var(--text-muted)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                {user?.email}
              </div>
            </div>
            <button className="icon-btn" onClick={handleLogout} title="Sign out" aria-label="Sign out" style={{ width: 32, height: 32 }}>
              <LogOut size={15} />
            </button>
          </div>
        </div>
      </aside>

      {/* Main column */}
      <div className="main-col">
        <header className="topbar">
          <button className="icon-btn menu-toggle" onClick={() => setNavOpen(true)} aria-label="Open menu">
            <Menu size={20} />
          </button>

          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", minWidth: 0 }}>
            <span className="topbar-crumb">HealthVault</span>
            <span className="topbar-crumb">/</span>
            <span className="topbar-title">{current?.label || "HealthVault"}</span>
          </div>

          <div className="topbar-spacer" />

          <form className="topbar-search" onSubmit={handleSearch} role="search">
            <Search size={15} />
            <input
              ref={searchRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search health records…"
              aria-label="Search health records"
            />
            <span className="kbd">/</span>
          </form>

          <Link href="/reminders" className="icon-btn" aria-label="Reminders" title="Reminders">
            <Bell size={18} />
          </Link>

          <div ref={menuRef} style={{ position: "relative" }}>
            <button
              onClick={() => setMenuOpen((o) => !o)}
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              style={{
                display: "flex", alignItems: "center", gap: "0.375rem",
                padding: "0.25rem 0.375rem 0.25rem 0.25rem", borderRadius: "999px",
                border: "1px solid var(--border-color)", background: "#FFFFFF", cursor: "pointer",
                transition: "box-shadow 0.15s, border-color 0.15s",
              }}
            >
              <div className="avatar" style={{ width: 30, height: 30, fontSize: "0.72rem" }}>{initials}</div>
              <ChevronDown size={14} color="var(--text-muted)" style={{ transition: "transform 0.2s", transform: menuOpen ? "rotate(180deg)" : "none" }} />
            </button>

            {menuOpen && (
              <div className="dropdown" role="menu">
                <div className="dropdown-header">
                  <div style={{ fontSize: "0.85rem", fontWeight: 600, color: "var(--text-primary)" }}>{user?.full_name}</div>
                  <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", overflow: "hidden", textOverflow: "ellipsis" }}>{user?.email}</div>
                </div>
                <Link href="/settings" className="dropdown-item" role="menuitem"><Settings size={15} /> Settings</Link>
                <Link href="/help" className="dropdown-item" role="menuitem"><HelpCircle size={15} /> Help & Support</Link>
                <div style={{ height: 1, background: "var(--color-neutral-100)", margin: "0.25rem 0" }} />
                <button className="dropdown-item danger" role="menuitem" onClick={handleLogout}>
                  <LogOut size={15} /> Sign out
                </button>
              </div>
            )}
          </div>
        </header>

        <main style={{ flex: 1, minWidth: 0 }}>
          {children}
        </main>
      </div>
    </div>
  );
}
