# HealthVault AI — Redesign v3 tasks

> Put this file at `frontend/REDESIGN_TASKS.md`. Do ONE task per run: the first unticked one in `REDESIGN_PROGRESS.md`.
> Each task lists the spec sections to read and the files it may change. **Changing any file not listed is not allowed**,
> except `frontend/REDESIGN_PROGRESS.md` (to tick the task) and any file needed to fix a build error this task caused.

---

## TASK 0 — Setup + page map
Spec: 0 · May change: `.gitignore`, `frontend/components.json`, `.21st/*`, `frontend/REDESIGN_PROGRESS.md`
1. `git status`. If there are uncommitted changes other than the 3 REDESIGN_* files, list them and STOP.
2. Create and switch to branch `redesign/v3`.
3. Check that `frontend/lib` (api.ts, auth-context.tsx, healthRanges.ts) is tracked. If the root `.gitignore` `lib/` rule hides it,
   add `!frontend/lib/` after that rule.
4. Fill in the **Page map** and **Setup facts** in `REDESIGN_PROGRESS.md`: for each route in `frontend/app`, list the file,
   the API/lib functions it calls, and the legacy classes (.card, .btn, .stat-card, .badge, .skeleton…) it uses. Use grep, and
   keep it short (one row per route). Also list the files in `frontend/components`.
5. Create `frontend/components.json` for the existing structure (tsx true, rsc true, Tailwind v4 so tailwind config "",
   css `app/globals.css`, aliases `@/components`, `@/components/ui`, `@/lib`, `@/lib/utils`, iconLibrary `lucide`).
6. Run `npx 21st init --design-context` once (check `npx 21st --help` for the flag). If it needs login, tell me and skip it.
7. Commit the 3 REDESIGN_* files plus this task's changes.

## TASK 1 — Tokens, fonts, dark mode, theme toggle
Spec: 0, 2, 4 (theme part only) · May change: `frontend/app/globals.css`, `frontend/app/layout.tsx`, new `frontend/components/ThemeToggle.tsx`, new `frontend/components/ThemeProvider.tsx`
- Before editing fonts, read only the `next/font` guide in `frontend/node_modules/next/dist/docs/`.
- Add every spec section 2 token for `:root` and `.dark`, and map them into Tailwind v4 with `@theme inline`. Do not enable preflight.
- Alias every OLD variable name to the new tokens. Keep legacy classes (.card, .btn…) working; pages must look and work as before.
- Geist + Geist Mono via `next/font/google`, and a `tabular-nums` utility.
- Light / dark / system theme with no flash on load. You may install `next-themes` if it isn't installed. Don't place the toggle anywhere yet.

## TASK 2 — Upgrade existing components/ui primitives
Spec: 0, 3 · May change: existing files in `frontend/components/ui/` only
- Add the spec section 3 Button and Badge variants and sizes. Make all 13 primitives use the new tokens (no hardcoded hex).
- Keep every existing export and prop working (backward-compatible). Don't use them in pages yet.

## TASK 3 — Add missing primitives + custom components
Spec: 0, 3 · May change: new files in `frontend/components/ui/`, `frontend/components/ui/index.ts`, `package.json` / lockfile
- Add the missing primitives from spec section 3 with `npx 21st add` or `npx shadcn@latest add` (21st-cli-use skill).
  **Never overwrite an existing file**: answer No if asked. Install lucide-react if it's missing.
- Hand-write EmptyState, StatCard, PageHeader and RangeBar (cva + `cn()`, tokens only). Export everything from `index.ts`.
- Don't use them in pages yet.

## TASK 4 — App shell
Spec: 0, 4 · May change: `frontend/components/AppLayout.tsx`, `frontend/components/PageEntranceAnimation.tsx`
- Rebuild the shell exactly as spec section 4 describes, using components/ui and ThemeToggle. Keep every existing nav route and the
  existing sign-out logic.
- Make PageEntranceAnimation use Magic UI BlurFade (respect reduced motion).
- Don't change page contents.

## TASK 5 — Login + Signup
Spec: 0, 5.1 · May change: `frontend/app/auth/login/*`, `frontend/app/auth/signup/*`, `frontend/components/AuthAside.tsx`
- Rebuild per spec 5.1. Keep the same fields, validation, handlers, redirects and API calls. Only markup and styles change.

## TASK 6 — Dashboard part 1
Spec: 0, 2 (Motion), 5.2 · May change: `frontend/app/dashboard/*` and new files in `frontend/components/dashboard/`
- New page layout (12-column grid + responsive order), greeting row, KPI StatCards with NumberTicker (only counts the API really
  returns), and the Health trends AreaChart (metric Tabs, ReferenceArea normal band, custom tooltip, `--chart-*` colors).
- For the other widgets, leave the existing content in place. Task 7 replaces it.
- Keep all data fetching exactly as it is. No fake numbers.

## TASK 7 — Dashboard part 2
Spec: 0, 5.2 · May change: `frontend/app/dashboard/*`, `frontend/components/dashboard/*`
- Needs attention (getMetricZoneInfo + detectSuddenChange + RangeBar), Today's medications, Upcoming reminders (AnimatedList),
  AI insight card, and the Recent records Table.
- Loading / empty / error state for every widget. Remove legacy classes from the dashboard.

## TASK 8 — Records
Spec: 0, 5.3 · May change: the records route files (see page map) and new files in `frontend/components/records/`
- Rebuild per spec 5.3. Filter and sort client-side on the data already fetched. Only actions that already exist.
  Remove legacy classes from this page.

## TASK 9 — Timeline
Spec: 0, 5.5 · May change: the timeline route files and new files in `frontend/components/timeline/`
- Rebuild per spec 5.5. Remove legacy classes from this page.

## TASK 10 — Health Metrics
Spec: 0, 5.4 · May change: the metrics route files, `frontend/components/AddMetricModal.tsx`, new files in `frontend/components/metrics/`
- Rebuild per spec 5.4. Move AddMetricModal onto Dialog (same fields and submit logic). Don't touch healthRanges.ts.

## TASK 11 — Medications
Spec: 0, 5.6 · May change: the medications route files, `AddMedicationModal.tsx`, `ScanMedicineModal.tsx`, new files in `frontend/components/medications/`
- Rebuild per spec 5.6. Move both modals onto Dialog with identical fields, handlers and API calls.

## TASK 12 — Reminders
Spec: 0, 5.7 · May change: the reminders route files, `AddReminderModal.tsx`, new files in `frontend/components/reminders/`
- Rebuild per spec 5.7. Move AddReminderModal onto Dialog with identical logic.

## TASK 13 — AI Assistant
Spec: 0, 5.8 · May change: the assistant route files and new files in `frontend/components/assistant/`
- Rebuild per spec 5.8. Suggested-prompt chips call the EXISTING send function. Don't change how messages are sent, received or stored.

## TASK 14 — Settings
Spec: 0, 5.9 · May change: the settings route files and new files in `frontend/components/settings/`
- Rebuild per spec 5.9. Show only settings that already exist, plus Appearance (wired to the theme from task 1).

## TASK 15 — Help + system pages
Spec: 0, 5.10, 5.11 · May change: the help route files, new `frontend/app/not-found.tsx`, `frontend/app/error.tsx`, new `loading.tsx` files
- Before adding not-found/error/loading, read only those guides in `node_modules/next/dist/docs/`.
- Rebuild Help per spec 5.10, keeping the existing FAQ content.

## TASK 16 — Clean-up
Spec: 0 · May change: `frontend/app/**`, `frontend/components/**` (only to remove the items below)
- Replace any remaining legacy classes and hardcoded hex colors (outside globals.css) with components/tokens, then delete the
  unused legacy CSS from globals.css. Remove emojis from the UI. Change nothing else.

## TASK 17 — Final check + docs
Spec: 0, 8 (FULL) · May change: files with real defects found by the review, `frontend/REDESIGN.md`
- Run the FULL check from spec section 8. Fix only real defects (not subjective suggestions).
- Add a short "v3" section to `frontend/REDESIGN.md`: tokens, components, page patterns.
- Report the Lighthouse scores and remaining suggestions. Do NOT push or merge. Ask me first.

## TASK 18 — (Optional) Landing page. Only run this if I ask for it.
Spec: 0, 5.12 · May change: `frontend/app/page.tsx`, new files in `frontend/components/landing/`
- First tell me what `/` does today and STOP for my OK. Then build per spec 5.12, keeping the logged-in redirect exactly as it is.
