# UI Redesign — Blue & White (v2)

Front-end only. No backend, API, database or auth logic was changed.

## What changed
- `app/globals.css` — new design system: palette (#1769AA primary, #12304A navy, #EAF4FC secondary,
  #F5F8FC background, #E3EAF1 border, #172B3A / #718096 text, #16A37A / #E9A23B / #DC5555 status),
  Inter + Plus Jakarta Sans, button/card/input/table/badge/modal/dropdown/toast/tab styles,
  hover/press/focus states, skeletons, entrance + stagger animations, `prefers-reduced-motion`,
  responsive breakpoints (1100 / 960 / 768 / 480px). All original class names still work.
- Tailwind v4 is now imported correctly (`theme` + `utilities`, no preflight) instead of v3 `@tailwind` directives.
- `components/AppLayout.tsx` — new shell: sidebar with animated active indicator, sticky top bar
  (breadcrumb, record search → `/records?q=…`, `/` shortcut, reminders, user menu), mobile drawer.
- `app/dashboard/page.tsx` — welcome banner, 4 KPI cards, quick actions, metric trend chart,
  upcoming reminders, tracked metrics, recent activity. All from real API data.
- `app/auth/login`, `app/auth/signup`, `app/page.tsx`, new `components/AuthAside.tsx` — split-screen auth.
- Every other page/modal: palette remapped, responsive page padding, modal enter animation,
  stacked grids on mobile, assistant page fits under the new top bar.

## Fixes made along the way
- Signup: removing a condition chip no longer submits the form (`type="button"`).
- Sidebar search pointed at a non-existent `/search` route; top-bar search now filters Health Records.
- Root `.gitignore` ignored `lib/`, so `frontend/lib/*` (api, auth-context, healthRanges) was never
  pushed — it's now un-ignored. Commit those files from your machine.

## v3 — Clinical Blue

- **Tokens.** `app/globals.css` maps light and dark color tokens to Tailwind v4 utilities such as `bg-surface`, `text-foreground`, and `border-border`. Geist Sans is used for interface text and Geist Mono for measurements. Users can choose Light, Dark, or System in Settings.
- **Components.** Use the shared controls in `components/ui/`. Pages use `PageHeader` for titles and actions, `StatCard` for summaries, `RangeBar` for reference ranges, and `EmptyState` when a collection is empty.
- **Page patterns.** `AppLayout` provides desktop and mobile navigation. Records use table and card views, the timeline groups events by date, and dashboard charts share the chart palette. Route skeletons cover loading, the error boundary offers a retry, and the 404 page links back to the dashboard.
