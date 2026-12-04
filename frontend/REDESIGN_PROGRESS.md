# HealthVault AI — Redesign v3 progress

> Put this file at `frontend/REDESIGN_PROGRESS.md`. The agent updates it after every task.
> This file is the project's memory: a new account or new chat reads it and continues from the first unticked task.

Branch: `redesign/v3` · Spec: `frontend/REDESIGN_V3_SPEC.md` · Direction: A "Clinical Blue"

## Tasks
- [x] 0 — Setup + page map
- [x] 1 — Tokens, fonts, dark mode, theme toggle
- [x] 2 — Upgrade existing components/ui primitives
- [x] 3 — Add missing primitives + EmptyState, StatCard, PageHeader, RangeBar
- [x] 4 — App shell (AppLayout)
- [x] 5 — Login + Signup + AuthAside
- [x] 6 — Dashboard part 1 (layout, greeting, KPIs, trends chart)
- [x] 7 — Dashboard part 2 (needs attention, meds, reminders, AI insight, recent records)
- [x] 8 — Records
- [x] 9 — Timeline
- [x] 10 — Health Metrics + AddMetricModal
- [x] 11 — Medications + AddMedicationModal + ScanMedicineModal
- [x] 12 — Reminders + AddReminderModal
- [x] 13 — AI Assistant
- [x] 14 — Settings
- [x] 15 — Help + 404 / error / loading
  - Rebuilt Help with searchable FAQ topic groups, added a dashboard link on the 404 page, a retry action on errors, and loading skeletons for five routes. TypeScript and production build passed.
- [x] 16 — Clean-up (legacy classes, emojis, hardcoded colors)
  - Migrated remaining legacy classes and hex colors to shared primitives and tokens, removed unused global CSS, and verified the remaining emoji literals only filter alert text. TypeScript and production build passed.
- [ ] 17 — Final check (FULL) + docs
  - In progress. Added v3 docs, corrected shared CSS contrast and enlarged the password toggle. TypeScript and build passed. Public routes checked at 1440px and 390px in both themes. Login Lighthouse scored 99 performance, 100 accessibility, 100 best practices and 100 SEO. Protected-page screenshots, console checks and dashboard Lighthouse await a signed-in test session.
  - Increased the shared dialog and sheet close targets from 36px to 40px. TypeScript and the production build passed. The local API (port 8000) and PostgreSQL (port 5433) were offline during the follow-up. The dashboard Lighthouse run and signed-in route checks are still open.
- [ ] 18 — (Optional) Landing page

## Page map (filled in by task 0; later tasks read this instead of scanning the repo)
| Route | File | API / lib functions used | Legacy classes used |
|---|---|---|---|
| `/` | `frontend/app/page.tsx` | `useAuth` | `label`, `spinner` |
| `/auth/login` | `frontend/app/auth/login/page.tsx` | `useAuth` | `alert`, `btn`, `card`, `form-group`, `input`, `label` |
| `/auth/signup` | `frontend/app/auth/signup/page.tsx` | `useAuth` | `alert`, `badge`, `btn`, `card`, `form-group`, `input`, `label` |
| `/dashboard` | `frontend/app/dashboard/page.tsx` | `useAuth`, `documentsApi.list`, `metricsApi.list/series/unverified`, `remindersApi.list/complete`, `medicationsApi.list` | `alert`, `badge`, `btn`, `card`, `empty-state`, `icon-tile`, `label`, `list-row`, `quick-action`, `quick-actions`, `skeleton`, `stat-card`, `stat-foot`, `stat-label`, `stat-value`, `welcome` |
| `/records` | `frontend/app/records/page.tsx` | `useAuth`, `documentsApi.list/get/upload/delete` | `alert`, `badge`, `btn`, `card`, `empty-state`, `input`, `label`, `pipeline-connector`, `pipeline-stage`, `pipeline-stages`, `skeleton`, `table`, `table-container` |
| `/records/[id]` | `frontend/app/records/[id]/page.tsx` | `useAuth`, `documentsApi.get/getUrl`, `metricsApi.list` | `badge`, `btn`, `card`, `empty-state`, `provenance-link`, `skeleton` |
| `/records/[id]/verify` | `frontend/app/records/[id]/verify/page.tsx` | `useAuth`, `metricsApi.unverified/verify` | `alert`, `btn`, `card`, `empty-state`, `input`, `label`, `provenance-link`, `skeleton` |
| `/metrics` | `frontend/app/metrics/page.tsx` | `useAuth`, `metricsApi.list/unverified`, `getMetricZoneInfo` | `btn`, `card`, `empty-state`, `label`, `skeleton`, `tabs` |
| `/metrics/[id]` | `frontend/app/metrics/[id]/page.tsx` | `useAuth`, `metricsApi.getSeries/delete`, `getMetricZoneInfo`, `detectSuddenChange` | `alert`, `btn`, `card`, `label`, `skeleton`, `table` |
| `/timeline` | `frontend/app/timeline/page.tsx` | `useAuth`, `timelineApi.get` | `btn`, `empty-state`, `provenance-link`, `skeleton` |
| `/medications` | `frontend/app/medications/page.tsx` | `useAuth`, `medicationsApi.list/update/delete` | `alert`, `btn`, `card`, `empty-state`, `label`, `skeleton` |
| `/reminders` | `frontend/app/reminders/page.tsx` | `useAuth`, `remindersApi.list/update/complete/delete`, `settingsApi.getProfile/updateNotificationEmail/sendTestEmail` | `alert`, `badge`, `btn`, `card`, `input`, `label`, `tab` |
| `/assistant` | `frontend/app/assistant/page.tsx` | `useAuth`, `assistantApi.chat/listConversations/getMessages/deleteConversation` | `btn`, `card`, `input`, `label` |
| `/settings` | `frontend/app/settings/page.tsx` | `useAuth`, `settingsApi.updateProfile/changePassword/getDataSummary/deleteAccount` | `alert`, `btn`, `card`, `form-group`, `input`, `label`, `skeleton`, `tab`, `table`, `table-container` |
| `/help` | `frontend/app/help/page.tsx` | `feedbackApi.list/submit` | `btn`, `card`, `form-group`, `input`, `label` |
| `/search` | `frontend/app/search/page.tsx` | `useAuth`, `searchApi.search` | `badge`, `card`, `input` |

### `frontend/components` files
- Shell/Auth/Modals (7): `AppLayout.tsx`, `AuthAside.tsx`, `PageEntranceAnimation.tsx`, `AddMedicationModal.tsx`, `AddMetricModal.tsx`, `AddReminderModal.tsx`, `ScanMedicineModal.tsx`
- `components/ui/` (13 + `index.ts`): `badge.tsx`, `button.tsx`, `card.tsx`, `checkbox.tsx`, `dropdown-menu.tsx`, `input.tsx`, `label.tsx`, `select.tsx`, `skeleton.tsx`, `spinner.tsx`, `switch.tsx`, `tabs.tsx`, `tooltip.tsx`, `index.ts` (all Native/Tailwind, 0 Radix)
- `components/magicui/` (7 + `index.ts`): `animated-gradient-text.tsx`, `animated-list.tsx`, `blur-fade.tsx`, `border-beam.tsx`, `magic-card.tsx`, `number-ticker.tsx`, `shimmer-button.tsx`, `index.ts`

## Setup facts (filled in by task 0)
- lucide-react installed: Yes (`^1.31.0`)
- Radix used by components/ui: No (0 `@radix-ui` packages in `package.json`; all 13 `components/ui/*.tsx` are Native/Tailwind)
- next-themes installed: No
- frontend/lib tracked by git: Yes (`api.ts`, `auth-context.tsx`, `healthRanges.ts`, `utils.ts`; no `lib/` rule in `.gitignore`)

## Notes per task
- **Task 0 — Noticed:**
  - `app/search/page.tsx` exists on disk even though `REDESIGN_V3_SPEC.md` §5 does not cover `/search` (and `REDESIGN.md` mentioned `/search` was non-existent). Also `app/records/[id]/verify/page.tsx` exists and is not separately detailed in spec §5.3; spec §5.11 `not-found.tsx`, `error.tsx`, and `loading.tsx` files do not exist yet.
  - `21st init --design-context --refresh` ran from repo root (monorepo `frontend/` subfolder), so `.21st/design.json` reports `"stack": []` and `"sources.tokens": []` even after adding `frontend/components.json`.
  - `frontend/lib/auth-context.tsx` had local `NEXT_PUBLIC_DEV_BYPASS_AUTH` changes that were stashed (`dev-auth-bypass (not for production)`) per user instruction.
  - Default `npm run build` (Turbopack) failed in sandbox spawning PostCSS worker for `globals.css`; `npx tsc --noEmit` and `npx next build --webpack` passed (16/16 pages).
- **Task 1 — Noticed:**
  - Spec §2 `--subtle-foreground` (`#64748B`) over `--background` (`#F6F8FB`) measures `4.47:1` (just under 4.5:1 AA body; `4.76:1` over `--surface`).
  - Legacy `--ring` in `globals.css` was a `box-shadow` string while Spec §2 defines `--ring: #3B82F6`; internal `globals.css` focus rules were switched to `--ring-shadow`.
  - Legacy `.welcome`, `.auth-aside`, `.ai-insight-panel`, `.btn-primary`, `.topbar`, and `.chat-bubble.user` still contain hardcoded hex gradients/`#fff` (addressed in Tasks 4–16).
  - `next/font/google` (`Geist` + `Geist_Mono`) requires network access at build time, so `npx next build --webpack` ran outside the sandbox.
- **Task 2 — Noticed:**
  - `dropdown-menu.tsx` and `tabs.tsx` previously used `animate-in` / `fade-in-*` / `zoom-in-*` classes without `tailwindcss-animate` installed; removed those inert classes.
  - All 13 `components/ui/*` primitives remain native/Tailwind (no Radix packages added yet) and remain unused by `app/*` pages until Tasks 4–15.
  - Sandbox `npx next build --webpack` failed with `EPERM` on `mkdir` inside `.next/` (from Task 1's unsandboxed build); unsandboxed `npx next build --webpack` passed (16/16).
- **Task 3 — Noticed:**
  - `npx shadcn@latest add` added `cn@^0.5.2`, `next-themes@^0.4.6`, `radix-ui@^1.8.1`, and `sonner@^2.0.8` to `package.json`, and generated `from "cn"` imports plus unmapped shadcn classes (`bg-card`, `bg-popover`, `bg-muted`, `border-input`, `text-destructive`); all 13 new files were aligned to `@/lib/utils`, v3 tokens, and `@/components/ThemeProvider` (`sonner.tsx`).
  - `accordion.tsx` still carries `animate-accordion-up/down` utility names from shadcn without `tailwindcss-animate`.
  - `frontend/lib/healthRanges.ts` embeds `⚡`/`⚠️` emojis in `detectSuddenChange` strings (untouched per Hard Rule 1).
  - Unsandoxed `npx next build --webpack` passed (16/16) after sandbox `EPERM` on `.next/` `mkdir`.
- **Task 4 — Noticed:**
  - Previous `AppLayout.tsx` included a topbar search input (`/records?q=...` + `hv-search` event) and a Reminders bell link; Spec §4 replaces the topbar right side with `ThemeToggle`, primary `Upload record` link button, and mobile account avatar.
  - Previous `PageEntranceAnimation.tsx` was an unused full-screen neon splash loader; replaced with a `BlurFade` wrapper (no-op when `children` is omitted).
  - Unsandoxed `npx next build --webpack` passed (16/16) after sandbox `EPERM` on `.next/` `mkdir`.
- **Task 5 — Noticed:**
  - No forgot-password route or flow exists, so the `"Forgot password?"` link was omitted per Spec §5.1.
  - `"Remember me"` checkbox on `/auth/login` is UI-only (`frontend/lib/auth-context.tsx` untouched per Hard Rule 1).
  - `AuthAside.tsx` uses a subtle `--primary` → `#0A0F1C` linear gradient for the deep brand panel; legacy `.auth-*`, `.form-group`, `.alert`, `.btn`, `.input`, `.label` classes removed from auth pages.
  - Unsandoxed `npx next build --webpack` passed (16/16) after sandbox `EPERM` on `.next/` `mkdir`.
- **Task 6 — Noticed:**
  - `components/magicui/number-ticker.tsx` hardcodes `text-neutral-900`; overridden with `className="text-foreground tracking-tight"` in Dashboard KPIs (to clean up in Task 16).
  - Non-chart Dashboard widgets (`LegacyMetricCard`, recent docs, unverified banner, quick actions, reminders) keep their legacy classes until Task 7 replaces them.
  - `medicationsApi.list` count (`medCount`) is used directly as fetched without altering API logic (Hard Rule 1).
- **Task 7 — Noticed:**
  - `components/magicui/animated-list.tsx` reverses items in animated mode vs reduced-motion mode; passed `[...displayReminders].reverse()` in `UpcomingRemindersCard` (left `animated-list.tsx` for Task 16).
  - `medicationsApi.list` exposes `frequency` and `status` without a daily dose-log endpoint, so `TodaysMedicationsCard` holds check state client-side (Hard Rule 1).
  - Stripped leading `⚡`/`⚠️` emojis from `detectSuddenChange` strings inside `NeedsAttentionCard` per Hard Rule 7; `AddMetricModal` stays legacy until Task 10.
- **Task 8 — Noticed:**
  - Mounted `<Toaster />` locally on `/records` and `/records/[id]/verify` because `layout.tsx` was outside Task 8's allowed files (move to root layout / `AppLayout.tsx` in Task 16 if desired).
  - `documentsApi.list()` now fetches all records without the `search` parameter so search/type filtering and sorting happen client-side; `window.alert()` calls were replaced with `sonner` toasts and a `Dialog` delete confirm.
  - `npx next build --webpack` ran with `BypassSandbox: true` after sandbox `.next/` `mkdir` hit `EPERM`.
- **Task 9 — Noticed:**
  - `timelineApi.get({ page, page_size: 20 })` and `TimelineEvent` (`document_id`, `metric_id`, `event_type`) currently emit `document_*`, `metric_*`, and `account_created` events on `/timeline`; event-type chips (`Records`, `Metrics`, `Medications`, `Reminders`, `AI notes`, plus `Account` when present) and date-range filters run client-side on loaded events without changing API parameters (Hard Rule 1).
  - Added visible `error` + retry `<Alert>` handling where the previous `/timeline` page silently swallowed `timelineApi.get` errors.
  - `npx next build --webpack` ran with `BypassSandbox: true` after sandbox `.next/` `mkdir` hit `EPERM`.
- **Task 10 — Noticed:**
  - Previous `/metrics` passed `category` directly to `metricsApi.list({ category })`, which hid all category tabs whenever a category was selected; switched to loading all metrics once and filtering category tabs client-side, plus enriching cards via `metricsApi.getSeries` (`Promise.allSettled`) for sparklines and `detectSuddenChange`.
  - Replaced `window.confirm()` / `window.alert()` on `/metrics/[id]` with a `Dialog` confirmation and `sonner` `toast` + local `<Toaster />` (can be centralized in `layout.tsx` / `AppLayout.tsx` in Task 16), and replaced `🚨`/`⚠️`/`⚡` emojis in detail alerts/`AddMetricModal` + stripped emojis from `detectSuddenChange` output per Hard Rule 7 (`healthRanges.ts` left untouched).
  - First sandbox `npx next build --webpack` hit transient `.next/` `mkdir` `EPERM`; retry in sandbox passed (16/16 routes).
- **Task 11 — Noticed:**
  - `medicationsApi.list` does not return daily dose-log taken/missed records, so `MedicationCard` renders `frequency` as schedule pills without fabricating taken/missed states (Hard Rule 6).
  - Switched `/medications` to load `medicationsApi.list()` once and filter `Active` / `Past` tabs and condition chips client-side; replaced `window.confirm()` / `window.alert()` with `Dialog` confirmations and `sonner` `toast` + local `<Toaster />`.
  - `npx next build --webpack` ran with `BypassSandbox: true` after 3 sandbox `.next/` `mkdir` `EPERM` failures.
- **Task 12 — Noticed:**
  - `components/ui/switch.tsx` renders a visual track `div` next to a `sr-only` `<input>`, so clicking the track directly wouldn't toggle without a wrapping `<label>` (wrapped `<Switch>` in a `<label>` in `ReminderRow.tsx`; left `switch.tsx` for Task 16).
  - `ReminderItem.next_due_date` is date-only (`YYYY-MM-DD`) in the API/modal (`AddReminderModal`), so `ReminderRow` displays the mono due date + relative overdue/today status; replaced `window.confirm()` / `window.alert()` on `/reminders` with a `Dialog` confirmation and `sonner` `toast` + local `<Toaster />`.
  - `npx next build --webpack` ran with `BypassSandbox: true` after 3 sandbox `.next/` `mkdir` `EPERM` failures.
- **Task 13 — Noticed:**
  - Previous `app/assistant/page.tsx` rendered assistant responses as plain text without a markdown library; added a zero-dependency React formatter (`MessageContent.tsx`) supporting paragraphs, lists, tables, inline code, and code blocks without adding packages or `dangerouslySetInnerHTML`.
  - `components/magicui/border-beam.tsx` uses `colorFrom`/`colorTo` defaults `#2168D5`/`#7FB8F9` unless overridden; passed `var(--primary)` and `var(--ring)` from `/assistant` (left `border-beam.tsx` for Task 16).
  - `npx next build --webpack` ran with `BypassSandbox: true` after 3 sandbox `.next/` `mkdir` `EPERM` failures.
- **Task 14 — Noticed:**
  - `settingsApi` exposes `updateProfile`, `changePassword`, `getProfile`/`updateNotificationEmail`/`sendTestEmail`, `getDataSummary`, and `deleteAccount` (no data-export endpoint or per-type notification toggles); showed only existing settings plus `Appearance` wired to `useTheme()`, and omitted the legacy `Support` tab (already a dedicated `/help` route).
  - Replaced `window.alert()` on account delete failure with `sonner` `toast` + local `<Toaster />` and moved account deletion confirmation into a `Dialog`.
  - `npx next build --webpack` ran with `BypassSandbox: true` after 3 sandbox `.next/` `mkdir` `EPERM` failures.
