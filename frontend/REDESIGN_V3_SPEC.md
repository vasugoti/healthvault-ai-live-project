# HealthVault AI — Redesign v3 Spec (source of truth for every redesign prompt)

> Put this file at `frontend/REDESIGN_V3_SPEC.md`. Every redesign prompt tells the agent to read it first.
> Goal: a complete, professional, trustworthy healthcare SaaS UI across every page. The goal is "a product people
> would trust with their medical records", not "flashy".

---

## 0. HARD RULES (never break these)

1. **Presentation only.** Do NOT change API calls, `frontend/lib/*` (api.ts, auth-context.tsx, healthRanges.ts), auth logic,
   data shapes, route paths, backend code, or environment variables. If a UI change truly needs a logic change, STOP and ask me.
2. **Next.js 16:** follow `frontend/AGENTS.md`. Read the relevant guide in `frontend/node_modules/next/dist/docs/` before writing
   code, and follow its deprecation notices.
3. **Tailwind v4 setup:** read `frontend/REDESIGN.md` first. The project uses Tailwind v4 **without preflight**. Do not turn preflight
   on and do not add `tailwind.config.js` unless the docs require it. Tokens live in `frontend/app/globals.css`.
4. **Secrets:** never open, print or commit `.env`, `.env.local`, `~/.config/21st/auth.json` or any key or token.
5. **Component sources, in this order:**
   1. Existing primitives in `frontend/components/ui/*` (13) and `frontend/components/magicui/*` (7). These are currently unused;
      this redesign is where they get wired in.
   2. New primitives via the `21st-cli-use` skill (`21st search`, `21st add`) or `npx shadcn@latest add`. **Never overwrite an
      existing file in `components/ui/`.** If a command asks to overwrite, answer No.
   3. Hand-written components that follow the same pattern (cva + `cn()` from `@/lib/utils`).
   No other UI kits (no MUI, Chakra, Mantine, Aceternity, DaisyUI).
6. **No fake data.** Every widget shows real data from the existing API. When there is no data, show a designed empty state.
   Never hardcode sample numbers.
7. **No emojis in the UI.** Use `lucide-react` icons. If lucide-react isn't installed, install it. It is the only new runtime
   dependency allowed without asking, apart from Radix packages that `21st add` / shadcn pull in for a primitive.
8. **Paid 21st AI:** `21st generate` and `21st iterate` use credits. Ask me before using them. `21st search`, `21st add` and
   `21st review` are fine.
9. **Git:** work on branch `redesign/v3`. Commit at the end of each phase. Never push to `main` or merge without asking me.
   Don't commit `.claude/`, `.codex/`, `.cursor/` or `.agents/` unless I say so.
10. **Each task ends with the LIGHT check (section 8).** Use the FULL check only when a task says so.
11. **STRICT SCOPE.** Do only the task you were given. Do not fix, refactor, rename, restyle or "improve" anything else.
    Put anything else you notice under "Noticed" in your report.
12. **Save credits.** Read only the spec sections the task names. Don't re-scan the whole repo: the page map is in
    `frontend/REDESIGN_PROGRESS.md`. No browser, screenshots or Lighthouse unless the task asks for them. Keep reports short.

---

## 1. Design direction (default = Direction A, "Clinical Blue")

If Phase 0 records a different chosen direction in `.21st/design.json`, that choice wins over this section.

**Personality:** calm, precise, trustworthy, quietly premium. Reference feel: Linear, Stripe Dashboard, One Medical, Oura web.
Lots of white space, crisp 1px borders, one confident blue, color used only for meaning (status, primary action).

**Avoid:** gradients on text or backgrounds inside the app, glassmorphism, neon, heavy shadows, more than one accent color,
center-aligned body text, decorative illustrations on data pages, and animation that delays reading data.

---

## 2. Design tokens (`frontend/app/globals.css`)

Keep every **existing** CSS variable name working (`--primary`, `--surface`, `--border`, `--color-verified-*`, etc.).
Point old names at the new tokens instead of deleting them. Expose the tokens to Tailwind v4 through `@theme inline`.

### Light (`:root`)
| Token | Value | Use |
|---|---|---|
| `--background` | `#F6F8FB` | page background |
| `--surface` | `#FFFFFF` | cards, panels, sidebar |
| `--surface-2` | `#F1F4F9` | hover rows, inset areas, inputs (disabled) |
| `--border` | `#E2E8F0` | hairlines |
| `--border-strong` | `#CBD5E1` | inputs, dividers that need weight |
| `--foreground` | `#0F172A` | main text |
| `--muted-foreground` | `#475569` | secondary text |
| `--subtle-foreground` | `#64748B` | captions, meta |
| `--primary` | `#1D4ED8` | primary buttons, links, active nav |
| `--primary-hover` | `#1E40AF` | hover |
| `--primary-soft` | `#EFF4FF` | selected rows, active nav bg, chips |
| `--primary-foreground` | `#FFFFFF` | text on primary |
| `--ring` | `#3B82F6` | focus ring (2px + 2px offset) |
| `--success` / `--success-soft` | `#15803D` / `#ECFDF3` | normal range, taken, verified |
| `--warning` / `--warning-soft` | `#B45309` / `#FFF7E6` | borderline, due soon |
| `--danger` / `--danger-soft` | `#B91C1C` / `#FEF2F2` | out of range, missed, destructive |
| `--info` / `--info-soft` | `#0369A1` / `#F0F9FF` | neutral info, AI insight |
| `--chart-1..5` | `#1D4ED8, #0EA5A4, #7C3AED, #D97706, #64748B` | Recharts series |

### Dark (`.dark`). This block must exist; `21st-design-sync` needs both blocks.
| Token | Value |
|---|---|
| `--background` | `#0A0F1C` |
| `--surface` | `#111827` |
| `--surface-2` | `#1A2234` |
| `--border` | `#243047` |
| `--border-strong` | `#334155` |
| `--foreground` | `#E6EAF2` |
| `--muted-foreground` | `#A3ACBD` |
| `--subtle-foreground` | `#8591A6` |
| `--primary` | `#6B93FF` |
| `--primary-hover` | `#89A9FF` |
| `--primary-soft` | `#16234A` |
| `--primary-foreground` | `#0A0F1C` |
| `--success` / `--warning` / `--danger` / `--info` | `#4ADE80` / `#FBBF24` / `#F87171` / `#38BDF8` |
| soft variants | same hue at ~12% opacity over surface |

All text/background pairs must pass **WCAG AA** (4.5:1 body, 3:1 large text and UI). Verify them, don't assume.

### Typography
- Fonts via `next/font/google`: **Geist** (UI and headings) and **Geist Mono** (numbers in metrics and tables, IDs, times).
  Use `font-variant-numeric: tabular-nums` for every number column.
- Scale (px / line-height): 12/16 caption · 13/20 small · 14/20 body (app default) · 16/24 body-lg · 18/28 h4 · 20/28 h3 ·
  24/32 h2 (page title) · 30/36 h1 (dashboard greeting, auth) · 44/52 display (landing only).
- Weights: 400 body, 500 labels and nav, 600 headings. Letter-spacing −0.01em on headings 20px and up.

### Space, shape, depth
- 4px grid. Card padding 20–24px. Page padding 24px desktop / 16px mobile. Section gap 24px. Max content width 1280px.
- Radius: 6px chips/badges · 8px inputs/buttons · 12px cards/modals · 9999px avatars and pills.
- Shadows: `--shadow-sm: 0 1px 2px rgb(15 23 42 / .05)` on cards; `--shadow-md: 0 4px 16px rgb(15 23 42 / .08)`
  for dropdowns, popovers and modals only. In dark mode, use a border instead of a shadow.

### Motion
- 150ms for hover/press, 200ms for overlays, `cubic-bezier(.2,.8,.2,1)`. Respect `prefers-reduced-motion` everywhere.
- **Magic UI, used with restraint:**
  - `BlurFade`: page and section entrance (replaces or wraps `PageEntranceAnimation`). Short delays (≤ 0.25s total stagger).
  - `NumberTicker`: KPI numbers on the dashboard only.
  - `AnimatedList`: upcoming reminders feed on the dashboard.
  - `BorderBeam`: only on the AI Assistant composer while a response is streaming.
  - `MagicCard`, `ShimmerButton`, `AnimatedGradientText`: **landing/auth marketing surfaces only**, never inside the app.

---

## 3. Components to have in `components/ui/` (add what's missing)

Already present: badge, button, card, checkbox, dropdown-menu, input, label, select, skeleton, spinner, switch, tabs, tooltip.

Add if missing: **dialog** (all 4 modals move onto it), **sheet** (mobile nav, record detail drawer), **table**, **avatar**,
**separator**, **textarea**, **accordion** (Help FAQ), **progress**, **popover**, **scroll-area**, **toast** (sonner),
**breadcrumb**, **alert**, **empty-state** (custom: icon + title + one line + action), **stat-card** (custom: label, value,
delta, sparkline slot), **page-header** (custom: title, description, actions slot), **range-bar** (custom: shows a value
against low/normal/high zones using the healthRanges zone info).

Button variants: `primary`, `secondary` (surface + border), `ghost`, `destructive`, `link`; sizes `sm` 32px, `md` 36px, `lg` 44px, `icon`.
Badge variants: `neutral`, `primary`, `success`, `warning`, `danger`, `info`, `outline`. Each status badge pairs color with an
icon or text, so color is never the only signal.

---

## 4. App shell (`components/AppLayout.tsx`)

- **Sidebar (desktop ≥1024px):** 256px wide, collapsible to a 72px icon rail (remember the choice in localStorage). Logo at top.
  Groups: **Overview** — Dashboard, Records, Health Metrics, Timeline · **Care** — Medications, Reminders, AI Assistant.
  Bottom: Help & Support, Settings, then an account row (Avatar + name + email) that opens a DropdownMenu (Settings, Theme, Sign out).
  Active item: `--primary-soft` background, `--primary` text, 2px left indicator. Tooltips on the collapsed rail.
- **Top bar (64px, sticky, surface with a bottom border):** breadcrumb + page title on the left. On the right: theme toggle,
  a primary "Upload record" button (only if an upload action already exists in the app), and the account avatar on mobile.
- **Mobile (<1024px):** the sidebar becomes a Sheet opened from a hamburger. Optionally add a bottom tab bar with
  Dashboard, Records, Metrics, Assistant, More.
- Add a skip-to-content link, `<main id="content">`, and landmarks (`nav`, `header`, `main`).
- Theme: light / dark / system. Toggle the `.dark` class on `<html>`, store the choice, and avoid a flash on load (inline script or next-themes).

---

## 5. Page-by-page spec

Every page starts with `PageHeader` (title, one-line description, actions). Every list or grid has three designed states:
**loading** (Skeleton shaped like the real content), **empty** (EmptyState with a clear action), and **error**
(Alert with a retry button).

### 5.1 Login & Signup (`app/auth/login`, `app/auth/signup`, `components/AuthAside.tsx`)
- Split layout: left 45% brand panel (deep `--primary` → near-black solid, no loud gradient), right form panel on `--surface`.
- Brand panel: logo, headline "Your health records, organized and understood.", 3 trust points with lucide icons
  (Encrypted storage · You own your data · AI that explains, not diagnoses), and a small footer line. Hidden under 1024px.
- Form: max-width 400px. Heading + subtext, Label + Input pairs, password show/hide toggle, "Remember me" Checkbox and
  "Forgot password?" link (only if that flow exists), full-width primary Button with Spinner while submitting, inline field
  errors under each input, form-level error as an Alert. Signup adds a visual password-strength meter (UI only).
- Footer link to switch between login and signup. Autofocus the first field. Correct `autocomplete` attributes.

### 5.2 Dashboard (`app/dashboard`)
- Greeting row: "Good morning, {firstName}" (h1) + today's date + a secondary action.
- **KPI row** (4 StatCards, `NumberTicker`): total records, metrics tracked, active medications, reminders due today. Use only
  counts the existing API provides; drop a card if its data doesn't exist.
- **Main grid (12 col):**
  - Left 8 cols: **Health trends** card with metric Tabs and a Recharts AreaChart (1.5px line, 8% area fill, no grid noise
    except light horizontal lines, normal range drawn as a `ReferenceArea` band, custom tooltip on surface + shadow-md).
    Below it, **Recent records**: a compact Table with the last 5 records (title, type, date, status badge) and "View all".
  - Right 4 cols: **Needs attention** (metrics whose healthRanges zone isn't normal, plus sudden changes from
    `detectSuddenChange`, each with a RangeBar and a link), **Today's medications** (checklist with times),
    **Upcoming reminders** (`AnimatedList`), and an **AI insight** card (info-soft, lucide Sparkles icon) linking to the Assistant.
- Under 1024px: one column in this order: KPIs → Needs attention → Trends → Medications → Reminders → Records.

### 5.3 Records (`app/records`)
- PageHeader action: "Upload record".
- Toolbar: search Input with icon, type Select, date-range or sort Select, grid/table view toggle (remember the choice).
- **Grid view:** cards with a file-type icon tile, title (2-line clamp), provider/source, date (mono), tags, status badge
  (verified uses `--color-verified-*`), and a DropdownMenu (view, download, delete; only actions that already exist).
- **Table view:** sortable column headers, sticky header, row hover `--surface-2`, row click opens the detail.
- **Upload:** large dashed drop zone (drag-over state in `--primary-soft`), file-type hints, per-file progress, success toast.
- **Detail:** right-side Sheet (desktop) or full page (mobile) with a preview area, metadata list, extracted values
  (if the API returns them), and actions.
- Empty state: "No records yet. Upload a lab report, prescription or scan to get started."

### 5.4 Health Metrics (`app/metrics`)
- Category Tabs (whatever categories the data supports, e.g. Blood, Lipids, Vitals, Vitamins, Hormones).
- Metric cards grid: name, latest value (mono, 24px) + unit, RangeBar (low / normal / high from `getMetricZoneInfo`),
  zone badge, a sparkline of the last values, last-updated date, and a "Sudden change" warning badge from `detectSuddenChange`.
- Clicking a card opens a detail view with a full chart (range band, points, tooltip), a history Table, and a
  reference-range explanation.
- "Add metric" opens the restyled `AddMetricModal` (Dialog).
- Add a small, non-alarming note: "Reference ranges are general adult ranges. Talk to your doctor about your results."

### 5.5 Timeline (`app/timeline`)
- Vertical timeline grouped by month with sticky month headers. Each event has a colored icon node by type
  (record, metric, medication, reminder, AI note), a title, a meta line, and a link to the source.
- Filter chips by event type and a date-range filter. Load-more or virtualized list for long histories.

### 5.6 Medications (`app/medications`)
- Tabs: Active · Past. PageHeader actions: "Scan medicine" (secondary) and "Add medication" (primary).
- Medication cards: name, strength/dosage, form icon, frequency, schedule times as pills, start/end dates, notes,
  and a status badge. Show today's doses with taken/missed state if the data has it.
- **ScanMedicineModal:** a Dialog with a camera/upload drop zone, a scanning state (Spinner + "Reading label…"), and an
  editable review form of the extracted fields before saving.
- **AddMedicationModal:** a Dialog with grouped sections (Medicine · Dosage & schedule · Notes), inline validation,
  and a sticky footer with Cancel / Save.

### 5.7 Reminders (`app/reminders`)
- Sections: Today · Upcoming · Completed (Completed collapsible). Each row: time (mono), title, type badge,
  repeat info, an enable Switch, and a DropdownMenu.
- "Add reminder" opens the restyled `AddReminderModal` (Dialog) with date/time inputs and a repeat Select.
- Overdue items use warning styling with text, not color alone.

### 5.8 AI Assistant (`app/assistant`)
- Full-height chat layout inside the shell. Messages column max-width 760px, centered.
- User messages: right-aligned, `--primary-soft` bubble. Assistant messages: left, no bubble, small avatar mark,
  comfortable 15px/26px reading text. Keep the existing markdown rendering if there is one; style lists, tables and code.
- **Empty state:** title "Ask about your health records" + 4 suggested-prompt chips (e.g. "Explain my latest blood test",
  "Which metrics are out of range?", "Summarize my medications", "What changed since my last report?").
- **Composer:** sticky bottom, auto-growing Textarea (max 6 lines), Enter to send, Shift+Enter for a new line, send
  icon button, disabled while sending, `BorderBeam` while a response streams, and a typing indicator.
- Persistent disclaimer under the composer: "HealthVault AI can make mistakes and is not medical advice. Consult a doctor."
- Smooth auto-scroll to the newest message, plus a "Jump to latest" button when scrolled up.

### 5.9 Settings (`app/settings`)
- Two-column layout: section nav on the left (Tabs on mobile) and content on the right.
- Sections: **Profile** (avatar, name, email, DOB, etc., whatever fields exist) · **Account & security** (password change
  if it exists) · **Notifications** (Switch rows with descriptions) · **Appearance** (Light / Dark / System radio cards) ·
  **Privacy & data** (export / delete, only if they exist) · **Danger zone** (red-bordered card, confirm Dialog).
- Each section is a Card with a header, a description, and a footer save bar that appears only when there are changes.

### 5.10 Help & Support (`app/help` or wherever it lives)
- Hero search Input that filters the FAQ in place. FAQ in an Accordion grouped by topic. Contact card (email/support link
  that already exists). Links to Privacy / Terms if they exist.

### 5.11 System states (new files, UI only)
- `app/not-found.tsx` (404 with a link back to the Dashboard), `app/error.tsx` (friendly error + retry),
  and `loading.tsx` skeletons for dashboard, records, metrics, medications and reminders.

### 5.12 Landing page `/` (OPTIONAL, only in the phase where I ask for it)
- Only for logged-out visitors. Keep the current redirect for logged-in users exactly as it works now.
- Sections: sticky nav · hero (AnimatedGradientText badge, display headline, subtext, ShimmerButton "Get started" +
  secondary "Sign in", a real screenshot of the new dashboard) · 3–6 feature cards (MagicCard) · "How it works" in 3 steps ·
  security & privacy band · FAQ · final CTA · footer.
- No invented stats, testimonials, customer logos or certifications.

---

## 6. Content & tone
- Sentence case everywhere ("Add medication", not "Add Medication"). Short, plain, kind. No exclamation marks in errors.
- Dates: "3 Dec 2026"; times: "8:30 AM"; always show units next to values.
- Health language: describe values ("above the typical range"), never diagnose.

## 7. Accessibility
- Visible focus ring on every interactive element. Full keyboard support for Dialog, Sheet, DropdownMenu and Tabs (focus trap, Esc).
- Icon-only buttons get `aria-label`. Charts get a text summary or a table alternative. Inputs always have a Label.
- Touch targets at least 40px. Respect reduced motion. Lighthouse Accessibility ≥ 95.

## 8. Checks

### LIGHT check (end of every task, low credit)
1. In `frontend/`: `npx tsc --noEmit`, then `npm run build`. If one fails, show only the first error, fix only errors in
   files this task changed, and re-run.
2. Tick the task in `frontend/REDESIGN_PROGRESS.md` and add one line of notes under it (what changed, anything unfinished).
3. Commit on `redesign/v3`: `redesign(v3): task <n> <name>`.
4. Report in at most 8 lines: files changed · result of the checks · "Noticed" (problems seen but not touched).

### FULL check (final task only)
1. Everything in the LIGHT check.
2. `npx 21st review frontend/app frontend/components --json` (the `21st-ui-review` skill). Fix real defects; apply `--fix`
   only for deterministic, safe fixes. List subjective suggestions instead of applying them.
3. Browser subagent: screenshot every page at 1440px and 390px in light and dark mode, check console errors, and run
   Lighthouse on the dashboard and login pages.
