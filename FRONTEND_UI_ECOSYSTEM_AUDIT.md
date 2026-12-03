# HealthVault AI — Frontend UI & Antigravity Ecosystem Audit

> **Audit Scope & Note on Numbering:** This document contains **Sections 13–20** covering the **Antigravity Skills & Agent Ecosystem Audit** (read-only audit conducted on `2026-12-03`). No prior `FRONTEND_UI_ECOSYSTEM_AUDIT.md` existed in the repository at audit time, so this file was created directly with the requested Sections 13–20.
>
> **Safety & Read-Only Guarantee:** No skills, configurations, dependencies, or application source files were installed, modified, or removed. All secrets, API keys, and authentication files (`~/.config/21st/auth.json`, `.env`, `.env.local`) were excluded from inspection and never exposed.

---

## 13. Antigravity Skills Inventory

### Discovery Overview

Searches were performed across both **project-level** (`c:\Users\HP\Downloads\healthvaultai-share\`) and **user-level** (`C:\Users\HP\`) locations:

| Location Checked | Scope | Found? | Details |
|---|---|---|---|
| `.agents/skills/` | Project | **Yes** | 8 `21st-*` skills (active Antigravity project discovery root) |
| `.agent/skills/` | Project | No | Directory does not exist |
| `.claude/skills/` | Project | **Yes** | 8 duplicate `21st-*` skills (Claude Code harness) |
| `.codex/skills/` | Project | **Yes** | 8 duplicate `21st-*` skills (Codex harness) |
| `.cursor/skills/` | Project | **Yes** | 8 duplicate `21st-*` skills (Cursor harness) |
| `.gemini/antigravity/skills/` | Project | No | Directory does not exist |
| `frontend/node_modules/@reduxjs/toolkit/skills/` | Project (npm transitive) | **Yes** | 8 bundled Redux Toolkit skills (via `recharts` → `@reduxjs/toolkit@2.12.0`) |
| `~/.gemini/antigravity/skills/` | User | No | Directory does not exist |
| `~/.agents/skills/` | User | No | `~/.agents/` does not exist |
| `~/.claude/skills/` | User | **Yes** | 8 global duplicate `21st-*` skills |
| `~/.cursor/skills/` | User | **Yes** | 8 global duplicate `21st-*` skills |
| `~/.codex/skills/` | User | **Yes** | 8 global duplicate `21st-*` skills |
| `~/.gemini/antigravity/builtin/skills/` | User (Antigravity Built-in) | **Yes** | 16 built-in Antigravity platform skills |

**Counts at a glance:**
- **Distinct user-added skills:** **8** (`21st-*` skills from `@21st-dev/cli` pack `21st-design-runtime` v1.1.0, installed `2026-11-28`, currently untracked in Git)
- **Total on-disk skill copies of those 8 skills:** **56** (`32` project-level across `.agents`, `.claude`, `.codex`, `.cursor` + `24` user-level across `~/.claude`, `~/.cursor`, `~/.codex`)
- **Custom project-authored skills (`SKILL.md` written by you):** **0**
- **Built-in Antigravity skills:** **16** (in `~/.gemini/antigravity/builtin/skills/`, 13 exposed in standard chat + 3 internal/disabled-model-invocation swarm skills)
- **Transitive npm package skills (`node_modules`):** **8** (`@reduxjs/toolkit` skills, not mounted by Antigravity)
- **Referenced-only (missing) skills:** **3** (`add-dark-mode`, `oklch-skill`, `/design-sync` mentioned in `21st-design-sync/SKILL.md`)

---

### Detailed Skill Profiles

#### A. Project-Level User-Installed Skills (`.agents/skills/` + `.claude/`, `.codex/`, `.cursor/`)

All 8 skills below come from `.21st/skills.lock` (`pack: 21st-design-runtime@1.1.0`, owner `21st.dev`, license `MIT`, installed `2026-11-28T15:10:20Z`). Note that `.21st/skills.lock` explicitly records the `claude`, `cursor`, and `codex` paths, while `.agents/skills/` holds byte-for-byte identical copies (verified by SHA-256) that Antigravity discovers natively.

1. **`21st-ai`** (v1.1.0)
   - **Directory / `SKILL.md`:** `.agents/skills/21st-ai/SKILL.md` (duplicated in `.claude/`, `.codex/`, `.cursor/` and globally in `~/.claude/`, `~/.cursor/`, `~/.codex/`)
   - **Description:** Generate, preview, iterate, and pull HTML+Tailwind UI sketches using 21st AI (`21st` CLI or MCP tools).
   - **Main Capabilities:** Sketch UI variants ("takes") from prompts (`generate`), list takes (`generation`), apply paid iterative natural-language refinements (`iterate`), make free deterministic sketch/code edits (`edit_take` / `take-edit`), read user notes (`notes`), record landing outcomes, and export copy-prompts (`take`).
   - **Tools / Scripts Used:** `21st` CLI (`@21st-dev/cli`), optional 21st MCP tools (`get_usage`, `generate`, `get_generation`, `iterate_generation`, `get_generation_job`, `get_take`, `edit_take`, `get_notes`, `update_note`, `record_take_outcome`, `send_feedback`). No local bundled scripts.
   - **When to Activate:** When asked to sketch/generate new UI with 21st AI, iterate on a generated take, or pull draft code.
   - **Related Dependencies:** `@21st-dev/cli` (`frontend/package.json`), 21st account auth (`21st login` or `TWENTYFIRST_TOKEN`), AI credits / `aiGenerationEnabled: true` for generation & iteration, optional `.21st/design.json` context, optional 21st MCP server.
   - **Scope & Status:** Project-level (plus user-level duplicates). **Installed and available** (CLI present; **Installed but unused** in codebase; MCP tools **Unavailable/Not configured**).

2. **`21st-cli-use`** (v1.0.1)
   - **Directory / `SKILL.md`:** `.agents/skills/21st-cli-use/SKILL.md` (+ duplicates)
   - **Description:** Search, inspect, install, and pull React/shadcn components, themes, templates, and SVG logos from the 21st.dev catalog via `21st` CLI.
   - **Main Capabilities:** Catalog search (`21st search`), free brand/UI SVG logo search via svgl.app (`21st logo`), retrieve component/theme code (`21st get`, `21st theme`), install registry components into `components/ui/` (`21st add`), manage bookmarks/teams (`21st bookmarks`, `21st teams`), write MCP configs (`21st init`), and check quotas (`21st usage`).
   - **Tools / Scripts Used:** `21st` CLI (`npx @21st-dev/cli`), `npx shadcn@latest add`, optional MCP (`search`, `get_component`, `get_usage`). No local bundled scripts.
   - **When to Activate:** Searching/installing 21st components or themes, or **auto-activate when a project has `components.json`**.
   - **Related Dependencies:** `@21st-dev/cli`, `components.json` (currently **missing** in `frontend/`), 21st auth for code retrieval/bookmarks.
   - **Scope & Status:** Project-level (plus user-level duplicates). **Installed and available**, currently **Installed but unused** (auto-activation condition `components.json` is absent).

3. **`21st-design-sync`** (v1.0.0)
   - **Directory / `SKILL.md`:** `.agents/skills/21st-design-sync/SKILL.md` (+ duplicates)
   - **Description:** Extracts the project's `:root` and `.dark` CSS design tokens (`globals.css`) and publishes them to the public 21st.dev theme library.
   - **Main Capabilities:** Locate CSS token files, validate non-empty `:root` and `.dark` blocks, name/tag theme, publish (`21st publish-theme`), edit/delete published themes.
   - **Tools / Scripts Used:** `21st` CLI (`publish-theme`, `edit`, `delete`). No local bundled scripts.
   - **When to Activate:** When user asks to publish/share/sync the project's CSS theme (`globals.css`) to 21st.dev.
   - **Related Dependencies:** `@21st-dev/cli`, `21st_sk_*` API key (login session insufficient), `frontend/app/globals.css` (note: HealthVault AI has `:root` tokens in `globals.css` but **no `.dark` block**; skill references missing `add-dark-mode` / `oklch-skill` to generate one).
   - **Scope & Status:** Project-level (plus user-level duplicates). **Installed and available**, **Installed but unused**.

4. **`21st-registry`** (v1.0.0)
   - **Directory / `SKILL.md`:** `.agents/skills/21st-registry/SKILL.md` (+ duplicates)
   - **Description:** Publish and manage your own React components, themes, templates, and public 21st.dev bento profile page via `21st` CLI.
   - **Main Capabilities:** Inventory personal/team components and drafts (`21st components`, `21st open`), publish self-contained components with live `settings` controls/knobs (`21st publish`), publish themes/templates, edit/unpublish/delete, submit to catalog, manage profile bento blocks (`21st profile`).
   - **Tools / Scripts Used:** `21st` CLI + 21st Studio browser review. No local bundled scripts.
   - **When to Activate:** Publishing, updating, managing visibility, or organizing components/themes/templates/profile on 21st.dev.
   - **Related Dependencies:** `@21st-dev/cli`, 21st login session or `21st_sk_*` API key.
   - **Scope & Status:** Project-level (plus user-level duplicates). **Installed and available**, **Installed but unused**.

5. **`21st-ui-build`** (v1.0.1)
   - **Directory / `SKILL.md`:** `.agents/skills/21st-ui-build/SKILL.md` (+ duplicates)
   - **Description:** Build or substantially update production UI grounded in `.21st/design.json` / `.21st/DESIGN.md`, existing project components, and 21st catalog search.
   - **Main Capabilities:** Load project design context (`21st init --design-context`), search 21st catalog (`21st search --context auto`), reuse existing primitives, implement framework-native React/Tailwind code preserving a11y/responsiveness/states, and run `21st review` after changes.
   - **Tools / Scripts Used:** `21st` CLI (`init --design-context`, `search`, `usage`, `generate`, `review`) or MCP (`search`, `get_component`, `get_usage`).
   - **When to Activate:** Implementing a screen, page, section, component, or visual polish in an existing web app.
   - **Related Dependencies:** `@21st-dev/cli`, `.21st/design.json` & `.21st/DESIGN.md` (both currently **missing**).
   - **Scope & Status:** Project-level (plus user-level duplicates). **Installed and available**, **Installed but unused**.

6. **`21st-ui-explore`** (v1.0.1)
   - **Directory / `SKILL.md`:** `.agents/skills/21st-ui-explore/SKILL.md` (+ duplicates)
   - **Description:** Explore and compare 3 meaningfully different UI/UX directions grounded in project context and 21st inspiration.
   - **Main Capabilities:** Read `.21st/design.json`, search 21st references, define 3 distinct structural/interaction directions (not color-only swaps), create comparable previews (hosted or agent-coded), compare tradeoffs, and record chosen direction in `.21st/design.json`.
   - **Tools / Scripts Used:** `21st` CLI (`init --design-context`, `search`, `usage`, `generate`) or MCP.
   - **When to Activate:** When visual direction is undecided and user asks for options, variants, or redesign concepts.
   - **Related Dependencies:** `@21st-dev/cli`, `.21st/design.json` (currently **missing**).
   - **Scope & Status:** Project-level (plus user-level duplicates). **Installed and available**, **Installed but unused**.

7. **`21st-ui-review`** (v1.0.0)
   - **Directory / `SKILL.md`:** `.agents/skills/21st-ui-review/SKILL.md` (+ duplicates)
   - **Description:** Evidence-based UI, accessibility, responsiveness, and design-system drift review using `21st review` and source inspection.
   - **Main Capabilities:** Run deterministic CLI checks (`21st review <path> --json`), inspect component states, categorize defects vs subjective advice, apply safe deterministic `--fix` edits, re-verify with tests.
   - **Tools / Scripts Used:** `21st` CLI (`review`, `review --fix`).
   - **When to Activate:** UI audits, design QA, accessibility reviews, responsiveness checks.
   - **Related Dependencies:** `@21st-dev/cli`, `.21st/design.json` (currently **missing**).
   - **Scope & Status:** Project-level (plus user-level duplicates). **Installed and available**, **Installed but unused**.

8. **`21st-video`** (v1.0.1)
   - **Directory / `SKILL.md`:** `.agents/skills/21st-video/SKILL.md` (+ duplicates)
   - **Description:** Create and edit product, launch, demo, or social videos from the current repository using 21st video MCP tools.
   - **Main Capabilities:** Discover video blocks, create video documents, open live editor, apply revision-aware edits, upload local assets, inspect rendered frame snapshots, propose 3 scene variants, and export 720p/1080p video.
   - **Tools / Scripts Used:** 21st MCP tools (`video_get_doc`, `video_list_blocks`, `video_search_blocks`, `video_create_project`, `video_apply_ops`, `video_upload_asset`, `video_finalize_asset`, `video_snapshot`, `video_propose_variants`, `video_export`, `video_export_status`).
   - **When to Activate:** When user asks to create or edit a product/launch/demo video.
   - **Related Dependencies:** **Requires the `21st` MCP server** (with `video_*` tools).
   - **Scope & Status:** Project-level (plus user-level duplicates). **Installed on disk, but MCP dependency is Missing / Inaccessible** (`mcp_config.json` is empty, so `video_*` tools are unavailable).

---

#### B. User-Level Built-in Antigravity Skills (`C:\Users\HP\.gemini\antigravity\builtin\skills\`)

These 16 skills are **built into Antigravity** (mounted by the platform, not custom user-authored skills):

| Skill Name | Folder / `SKILL.md` | Description & Main Capabilities | Tools / Scripts / Docs | Activation Trigger | Status |
|---|---|---|---|---|---|
| `agy-customizations` | `.../builtin/skills/agy-customizations/SKILL.md` | Explains Antigravity customization discovery, precedence, rules, skills, plugins, hooks, and MCP servers. | `docs/*.md` (6 reference guides) | Explaining or authoring Antigravity customizations | Built-in, Available |
| `antigravity-guide` | `.../builtin/skills/antigravity_guide/SKILL.md` | Reference & sitemap for AGY CLI, IDE, Antigravity 2.0, Python SDK, slash commands, keybindings. | `references/*.md` (4 docs) + live `antigravity.google` `.md` docs | Questions about using/configuring Antigravity | Built-in, Available |
| `automation` | `.../builtin/skills/automation/SKILL.md` | 5-turn interactive guide to create recurring cron background sidecars (`"builtin": "schedule"`). | `ask_question`, writes `~/.gemini/config/sidecars/<id>/sidecar.json` | `/automation` or requests for recurring scheduled tasks | Built-in, Available (Unused; 0 sidecars created) |
| `conversations` | `.../builtin/skills/conversations/SKILL.md` | Manage local Antigravity conversations via `ConversationService` Connect HTTP+JSON API. | `curl` / HTTP POST to `$ANTIGRAVITY_LS_ADDRESS` | List/rename/pin/star/archive/delete/start conversations (`disable-slash-command: true`) | Built-in, Available |
| `generative_ui` | `.../builtin/skills/generative_ui/SKILL.md` | Render interactive HTML/Tailwind/JS widgets inline (`<agent-embed>`) or as standalone artifacts. | `write_file` + `ArtifactMetadata`, allowlisted `gstatic` Tailwind | Visual diagrams, charts, interactive walkthroughs | Built-in, Available |
| `mcp-app-development` | `.../builtin/skills/mcp-app-development/SKILL.md` | Build, theme, package, and debug MCP Apps (`ui://` HTML resources rendered in chat/side pane). | MCP server SDKs, `_meta.ui`, `ext-apps` SEP-1865 | Adding interactive UI to MCP tools | Built-in, Available |
| `migrate-agent-settings` | `.../builtin/skills/migrate-agent-settings/SKILL.md` | Import MCP servers, skills, commands, subagents, and rules from Claude Code, Codex, Cursor, Gemini CLI into one Antigravity plugin. | Reads `~/.claude*`, `~/.codex*`, `~/.cursor*`, `~/.gemini*`; writes `~/.gemini/config/plugins/<name>/` | User asks to migrate agent settings into Antigravity | Built-in, Available (Unused; note `~/.claude/skills`, `~/.cursor/skills`, `~/.codex/skills` exist) |
| `migrate-workflows` | `.../builtin/skills/migrate-workflows/SKILL.md` | Scans legacy `workflows/*.md` and `workflows.json` and migrates them to `skills/<name>/SKILL.md`. | Filesystem search + file creation/archiving | Migrating deprecated `.agents/workflows/*.md` | Built-in, Available (Unused; 0 legacy workflows) |
| `swarm` (`native_swarm`) | `.../builtin/skills/native_swarm/SKILL.md` | Coordinator playbook for multi-agent parallel swarms collaborating via a shared message board. | `swarm`, `post_message`, `read_board`, `swarm_wait`, `logo.svg` | `/swarm` command (`disable-model-invocation: true`; backed by enabled `swarm` plugin) | Built-in, Configured (`plugins.swarm.enabled: true`) |
| `permissioned-github` | `.../builtin/skills/permissioned-github/SKILL.md` | Enforces `gh -R ORG/REPO` and HTTPS `git`, plus structured permission escalation strings. | `gh`, `git` | GitHub CLI / git permission errors | Built-in (Internal/not in active `<skills>` list) |
| `plugin` | `.../builtin/skills/plugin/SKILL.md` | Inventory, enable/disable, install/uninstall Marketplace plugins, or author/bundle plugins. | `lsrpc` (`GetAllPlugins`), `search_marketplace`, `<plugin-card>` | `/plugin` or managing/creating plugins | Built-in, Available |
| `run-workflow` | `.../builtin/skills/run-workflow/SKILL.md` | Write and execute Python orchestration scripts using `run_workflow` (`agent`, `parallel`, `pipeline`, `phase`). | `run_workflow` tool, Python 3.8+ | Multi-agent fan-out/pipeline workflows | Built-in, Available |
| `swarm_monitor` | `.../builtin/skills/swarm_monitor/SKILL.md` | Stall-detection cron monitor worker for an active `/swarm`. | `schedule`, `read_board`, `swarm_wait`, `post_message` | Only by designated swarm monitor worker (`disable-slash-command: true`) | Built-in, Available (Swarm-only) |
| `swarm_narrator` | `.../builtin/skills/swarm_narrator/SKILL.md` | Legacy swarm observer writing `view.json`/`view.html` for Swarm UI Overview (superseded by `swarm_pane`). | `read_board`, file writes | Only if explicitly requested in `/swarm` (`disable-slash-command: true`) | Built-in (Swarm-only) |
| `swarm_pane` | `.../builtin/skills/swarm_pane/SKILL.md` | Coordinator schema for writing `plan.json` and flagging screenshots for the Swarm UI Overview. | `write_file` (`plan.json`) | Only by `/swarm` coordinator (`disable-slash-command: true`) | Built-in, Available (Swarm-only) |
| `ui-plugin-navigation` | `.../builtin/skills/ui-plugin-navigation/SKILL.md` | Discovers enabled UI plugin sidecars and renders `sidecar://` toggle pills in chat. | Reads `sidecars/*/sidecar.json` | When a sidecar UI panel is relevant (`disable-slash-command: true`) | Built-in, Available |

---

#### C. Package-Bundled Transitive Skills (`frontend/node_modules/@reduxjs/toolkit/skills/`)

Installed automatically inside `node_modules` because `recharts@^3.10.1` depends on `@reduxjs/toolkit` (`2.12.0` installed; skill frontmatter lists `library_version: "2.11.2"`). Antigravity does **not** discover skills inside `node_modules`:

1. `build-modern-redux-apps/modern-redux` — `configureStore`, `Provider`, typed hooks, Next.js store lifetime.
2. `build-modern-redux-apps/redux-dataflow` — Event → reducer → selector → render loop.
3. `evolve-and-diagnose-redux-apps/debug-redux-toolkit-apps` — Debugging stale cache, selector churn, RTK Query bugs.
4. `evolve-and-diagnose-redux-apps/migrate-to-modern-redux` — `createStore` → `configureStore` / `createSlice` / RTK Query migration.
5. `manage-server-data/adopt-rtk-query` — `createApi`, caching, invalidation, optimistic updates.
6. `model-redux-state/build-slices-and-selectors` — `createSlice`, `createEntityAdapter`, lazy slices.
7. `model-redux-state/design-state-ownership` — Deciding Redux vs local/router state.
8. `orchestrate-side-effects/handle-side-effects` — RTK Query vs `createAsyncThunk` vs `createListenerMiddleware`.

**Status:** **Installed (transitive dependency artifact) and Unused** — HealthVault AI does not use Redux or RTK Query anywhere in `frontend/`.

---

## 14. Agent Rules and Instructions

### Discovered Rule & Instruction Files

| File | Location | Scope | Active in Antigravity? | What It Instructs the AI Agent to Do |
|---|---|---|---|---|
| `frontend/AGENTS.md` | `c:\Users\HP\Downloads\healthvaultai-share\frontend\AGENTS.md` | Directory (`frontend/`) | **Yes** (hierarchical rule; modified in git working tree) | Warns that Next.js 16 has breaking changes vs training data; requires reading `node_modules/next/dist/docs/` before writing code and heeding deprecations. Notes block is auto-maintained by `next dev` (`generate-agent-files.js`). |
| `frontend/CLAUDE.md` | `c:\Users\HP\Downloads\healthvaultai-share\frontend\CLAUDE.md` | Directory (`frontend/`) | **Claude Code pointer** (Antigravity reads `AGENTS.md` directly) | Contains `@AGENTS.md`, forwarding Claude Code to `frontend/AGENTS.md` so rules stay single-sourced. |
| `frontend/REDESIGN.md` | `c:\Users\HP\Downloads\healthvaultai-share\frontend\REDESIGN.md` | Reference doc (`frontend/`) | Reference only | Documents the v2 Blue & White design system (`globals.css`, `AppLayout.tsx`, `AuthAside.tsx`, dashboard/pages), Tailwind v4 no-preflight setup, bug fixes, and un-ignoring `frontend/lib/*`. |
| `frontend/README.md` | `c:\Users\HP\Downloads\healthvaultai-share\frontend\README.md` | Reference doc (`frontend/`) | Reference only | Standard `create-next-app` bootstrap instructions. |
| `frontend/node_modules/next/AGENTS.md` | `node_modules/next/` | Library package | No (`node_modules`) | Upstream Next.js notice pointing to `dist/docs/` for Next.js breaking changes. |
| `frontend/node_modules/recharts/AGENTS.md` | `node_modules/recharts/` | Library package | No (`node_modules`) | Upstream Recharts contributor guidelines (no hardcoded i18n strings, single-file `npm run test -- ...`, style rules). |

### Absent Rule Locations (Verified Empty / Not Present)
- **Project root:** No `AGENTS.md`, `GEMINI.md`, `CLAUDE.md`, `.cursorrules`, `.windsurfrules`, `.agents/rules/`, `.agents/rules.json`, `.agent/`, `.gemini/`, `rules/`, or `instructions/`.
- **User level:** No `~/.gemini/GEMINI.md`, `~/.claude/CLAUDE.md`, `~/.codex/AGENTS.md`, or `~/.cursor/` rules.

---

## 15. MCP Servers and Integrations

### Configured vs. Built-in vs. Referenced Integrations

| Integration / Server | Type | Config Location | Status | Available Tools / Surface | Dependent Skills |
|---|---|---|---|---|---|
| **User Global MCP Config (`mcp_config.json`)** | User-configured MCP registry | `C:\Users\HP\.gemini\config\mcp_config.json` | **Configured file exists, 0 bytes (empty)** — **0 custom MCP servers** | None | None |
| **Chrome DevTools MCP** | Antigravity Built-in MCP (powers `browser` subagent) | `C:\Users\HP\.gemini\antigravity\mcp\chrome_devtools\*.json` | **Built-in & Active** (via `browser` subagent) | **33 tool schemas:** `click`, `close_page`, `drag`, `emulate`, `evaluate_script`, `fill`, `fill_form`, `get_console_message`, `get_css_styles`, `get_network_request`, `handle_dialog`, `hover`, `lighthouse_audit`, `list_console_messages`, `list_network_requests`, `list_pages`, `navigate_page`, `new_page`, `performance_analyze_insight`, `performance_start_trace`, `performance_stop_trace`, `press_key`, `resize_page`, `screencast_start`, `screencast_stop`, `select_page`, `set_logpoints`, `take_heapsnapshot`, `take_screenshot`, `take_snapshot`, `type_text`, `upload_file`, `wait_for` | Indirectly supports UI inspection/browser workflows via `browser` subagent |
| **Swarm Built-in Plugin & Sidecar** | Antigravity Built-in Plugin (`swarm` + `swarm/swarm_board`) | `C:\Users\HP\.gemini\config\config.json` (`plugins.swarm.enabled: true`) & `builtin/plugins/swarm/plugin.json` | **Configured & Enabled** (dormant unless `/swarm` is invoked) | `swarm`, `post_message`, `read_board`, `swarm_wait`, plus `swarm_board` sidecar UI | `native_swarm` (`swarm`), `swarm_pane`, `swarm_monitor`, `swarm_narrator`, `ui-plugin-navigation` |
| **`21st` MCP Server** | External / Local MCP (not wired) | Referenced in `.agents/skills/21st-*/SKILL.md`; setup via `21st init --client ... --write` | **Referenced only — Not configured** | `get_usage`, `search`, `get_component`, `generate`, `get_generation`, `iterate_generation`, `get_generation_job`, `get_take`, `edit_take`, `get_notes`, `update_note`, `record_take_outcome`, `send_feedback`, plus `video_*` tools (`video_get_doc`, `video_list_blocks`, `video_search_blocks`, `video_create_project`, `video_apply_ops`, `video_upload_asset`, `video_finalize_asset`, `video_snapshot`, `video_propose_variants`, `video_export`, `video_export_status`) | **Required** by `21st-video`; optional parity for `21st-ai`, `21st-cli-use`, `21st-ui-build`, `21st-ui-explore` |
| **Other IDE MCP Configs** | Claude / Cursor / Codex / Gemini CLI | `~/.claude.json`, `~/.cursor/mcp.json`, `~/.codex/config.toml`, `~/.gemini/settings.json`, `<workspace>/.mcp.json` | **Missing / Not present** | None | None |
| **Antigravity Plugin Accounts** | Marketplace Auth | Checked via `list_plugin_accounts` | **0 connected accounts** | None | None |

### CLI & Project Integration Settings Observed
- `frontend/package.json` includes `@21st-dev/cli` (`^1.18.1`) in `devDependencies`.
- `C:\Users\HP\.config\21st\auth.json` and `skills.lock` exist (CLI session has been authenticated globally; credentials not inspected).
- `C:\Users\HP\.gemini\config\config.json` records 3 `globalPermissionGrants` entries from prior sessions (`pip install -r .\backend\requirements.txt`, `npx next build --webpack`, `npm install -D @21st-dev/cli`).
- `C:\Users\HP\.gemini\config\projects\077e42cb-c091-4c7a-b1cb-8bd4dac62aa8.json` registers `healthvaultai-share` as a known Antigravity project workspace.
- `.21st/` contains **only** `skills.lock` — `.21st/design.json` and `.21st/DESIGN.md` have **not** been generated (`21st init --design-context` has not been run).

---

## 16. Custom Agents and Workflows

| Category | Checked Locations | Count Found | Details |
|---|---|---|---|
| **Legacy / Custom Workflows** | `.agents/workflows/`, `workflows/`, `~/.gemini/config/global_workflows/`, `~/.gemini/config/workflows/` | **0** | None exist. |
| **Custom Agents** | `.agents/agents/`, `.claude/agents/`, `agents/`, `~/.claude/agents/` | **0** | None exist. |
| **Custom Commands / Prompts** | `commands/`, `~/.claude/commands/`, `~/.codex/prompts/`, `~/.gemini/commands/` | **0** | Note: Git commit `47d6d83` (`chore: remove unused scratch command file`) removed a previous scratch `command` file. |
| **Scheduled Cron Sidecars** | `~/.gemini/config/sidecars/` | **0** | Directory is empty; no custom cron automations exist. |
| **Hooks** | `hooks.json`, `.agents/hooks.json`, `~/.gemini/config/hooks.json` | **0** | None exist. |
| **Built-in Antigravity Subagents & Runners** | Runtime platform | **4 subagent types + 2 orchestration runners** | **Subagents:** `self`, `research`, `browser` (Chrome DevTools), `image-generator`, plus dynamic `define_subagent`. **Runners:** `run_workflow` (Python DAG/parallel/pipeline orchestration) and `/swarm` (`swarm` plugin + `swarm_board` sidecar). |

---

## 17. Frontend Development Skills

### Crucial Distinction: Instructions vs. Reusable Code

1. **The 8 `21st-*` skills are pure instruction/workflow manuals (`SKILL.md` only).**
   - They contain **zero** React components, CSS files, or bundled scripts (`bundledScripts: []` in `.21st/skills.lock`).
   - Instead, they instruct the agent how to use `@21st-dev/cli` (and optionally the `21st` MCP server) to search, retrieve, install, sketch, review, sync themes, or publish components.
2. **Actual reusable UI components live separately in `frontend/components/`** (added in commit `3124620`):
   - **Origin UI / shadcn-style primitives (`frontend/components/ui/`, 13 components + barrel):** `badge.tsx`, `button.tsx`, `card.tsx`, `checkbox.tsx`, `dropdown-menu.tsx`, `input.tsx`, `label.tsx`, `select.tsx`, `skeleton.tsx`, `spinner.tsx`, `switch.tsx`, `tabs.tsx`, `tooltip.tsx`, `index.ts`. Styled with Tailwind CSS v4 + `class-variance-authority` + `clsx` + `tailwind-merge` (`@/lib/utils`) mapped to HealthVault CSS variables (`--primary`, `--surface`, `--border`, `--color-verified-*`, etc.).
   - **Magic UI animated components (`frontend/components/magicui/`, 7 components + barrel):** `animated-gradient-text.tsx`, `animated-list.tsx`, `blur-fade.tsx`, `border-beam.tsx`, `magic-card.tsx`, `number-ticker.tsx`, `shimmer-button.tsx`, `index.ts`. Each cites its `https://magicui.design/docs/components/...` upstream source and includes `prefers-reduced-motion` handling (e.g., `blur-fade.tsx`).
   - **Custom application components (`frontend/components/`):** `AppLayout.tsx`, `AuthAside.tsx`, `PageEntranceAnimation.tsx`, `AddMedicationModal.tsx`, `AddMetricModal.tsx`, `AddReminderModal.tsx`, `ScanMedicineModal.tsx`.

### Current Disconnect Between Skills and Frontend Codebase
- **Zero adoption of `components/ui` and `components/magicui` in app pages:** A recursive search across `frontend/app/` and `frontend/components/*.tsx` found **0 imports** from `@/components/ui` or `@/components/magicui`. Pages like `frontend/app/dashboard/page.tsx` still rely on global CSS utility classes (`.card`, `.btn`, `.stat-card`, `.badge`, `.skeleton`) in `frontend/app/globals.css`.
- **Missing `components.json`:** `21st-cli-use` specifies *"Auto-activate when a project has a `components.json`"*. HealthVault AI does not have a `components.json`, so shadcn/21st auto-discovery is inactive.
- **Missing `.21st/design.json` and `.21st/DESIGN.md`:** `21st-ui-build`, `21st-ui-explore`, and `21st-ui-review` all start by reading `.21st/design.json` (and running `21st init --design-context` if missing). Neither file exists yet.
- **No dark mode block in `frontend/app/globals.css`:** `21st-design-sync` requires both `:root` and `.dark` blocks; `globals.css` currently defines only `:root` (light healthcare theme).
- **Frontend coverage matrix across skills:**
  - *Covered by `21st-*` skills:* UI/UX ideation (`21st-ui-explore`), production UI building (`21st-ui-build`), shadcn/21st component catalog & SVG logos (`21st-cli-use`), accessibility/responsive/drift QA (`21st-ui-review`), design token publishing (`21st-design-sync`), AI UI sketching (`21st-ai`), component library publishing (`21st-registry`), launch/demo videos (`21st-video`).
  - *Covered by built-in skills/tools:* Interactive visual diagrams/widgets (`generative_ui`), browser E2E inspection, CSS/network/console/Lighthouse/performance tracing (`browser` subagent via Chrome DevTools MCP).
  - *Covered by rules:* Next.js 16 breaking changes (`frontend/AGENTS.md`).
  - *Not covered by dedicated skills:* Aceternity UI (not installed), Tailwind v4 / Next.js App Router / Recharts deep-dive skills (only `AGENTS.md` pointers), automated unit/Playwright test runner skills.

---

## 18. Skill Dependency Map

```mermaid
flowchart TD
    User["Developer / User"] --> Agy["Antigravity Agent"]

    subgraph ProjectRules["Project Rules and Context"]
        AgentsMD["frontend/AGENTS.md (Next.js 16 rule)"]
        ClaudeMD["frontend/CLAUDE.md (@AGENTS.md)"]
        RedesignMD["frontend/REDESIGN.md"]
        Lockfile[".21st/skills.lock"]
        DesignCtx[".21st/design.json (MISSING)"]
        ShadcnCfg["components.json (MISSING)"]
    end

    subgraph ProjectSkills["Project Skills (.agents/skills/ + 3 harness mirrors)"]
        S_Build["21st-ui-build"]
        S_Explore["21st-ui-explore"]
        S_Review["21st-ui-review"]
        S_CLI["21st-cli-use"]
        S_AI["21st-ai"]
        S_Sync["21st-design-sync"]
        S_Reg["21st-registry"]
        S_Vid["21st-video"]
    end

    subgraph Builtin["User-Level Antigravity Built-ins"]
        B_Cust["agy-customizations, antigravity-guide, plugin"]
        B_Auto["automation, conversations, run-workflow"]
        B_UI["generative_ui, mcp-app-development, ui-plugin-navigation"]
        B_Mig["migrate-agent-settings, migrate-workflows"]
        B_Swarm["swarm plugin + swarm_* skills (enabled)"]
        BrowserSub["browser subagent"]
    end

    subgraph MCP["MCP and CLI Integrations"]
        DevToolsMCP["Chrome DevTools MCP (33 tools, Built-in)"]
        UserMCP["~/.gemini/config/mcp_config.json (EMPTY)"]
        CLI21["@21st-dev/cli v1.18.1 (Installed in frontend)"]
        MCP21["21st MCP Server (NOT CONFIGURED)"]
    end

    subgraph FrontendCode["HealthVault AI Frontend"]
        GlobalsCSS["frontend/app/globals.css (:root tokens only)"]
        Pages["frontend/app/* pages"]
        OriginUI["frontend/components/ui/* (13 Origin/shadcn, UNUSED)"]
        MagicUI["frontend/components/magicui/* (7 Magic UI, UNUSED)"]
        CustomComp["AppLayout, AuthAside, Modals"]
        ReduxSkills["node_modules/@reduxjs/toolkit/skills/* (8, UNUSED)"]
    end

    Agy --> ProjectRules
    Agy --> ProjectSkills
    Agy --> Builtin

    ClaudeMD -.-> AgentsMD
    S_Build & S_Explore & S_Review -.->|"Reads"| DesignCtx
    S_CLI -.->|"Auto-activates on"| ShadcnCfg
    S_Build & S_Explore & S_Review & S_CLI & S_AI & S_Sync & S_Reg --> CLI21
    S_AI & S_CLI & S_Build & S_Explore -.->|"Optional parity"| MCP21
    S_Vid -->|"REQUIRES"| MCP21
    UserMCP -.->|"0 servers"| MCP21

    S_Sync -.->|"Reads :root/.dark"| GlobalsCSS
    S_CLI -.->|"Installs into"| OriginUI
    BrowserSub --> DevToolsMCP
    DevToolsMCP -->|"Inspects live UI"| Pages
    Pages --> GlobalsCSS
    Pages --> CustomComp
    OriginUI -.->|"0 imports in pages"| Pages
    MagicUI -.->|"0 imports in pages"| Pages
```

---

## 19. Unused and Duplicate Skills

### Complete Classification Table

| Skill | Purpose | Location | Status | Capabilities |
|---|---|---|---|---|
| `21st-ai` | Sketch, iterate, and grab UI draft code via 21st AI | `.agents/skills/21st-ai/` (+ 6 mirror copies) | **Installed but unused** (MCP parity unavailable) | Prompt-to-UI takes, natural-language iteration, deterministic edits, copy-prompt export |
| `21st-cli-use` | Search/install 21st React components, themes, and SVG logos | `.agents/skills/21st-cli-use/` (+ 6 mirror copies) | **Installed but unused** (`components.json` missing) | Catalog search, svgl.app SVG logos, code retrieval, `21st add` install |
| `21st-design-sync` | Publish project `:root`/`.dark` CSS tokens as a 21st theme | `.agents/skills/21st-design-sync/` (+ 6 mirror copies) | **Installed but unused** | Extract CSS vars, publish/edit/delete community themes |
| `21st-registry` | Publish/manage components, themes, templates & bento profile | `.agents/skills/21st-registry/` (+ 6 mirror copies) | **Installed but unused** | Component publish with live knobs, Studio review, team libs, profile bento |
| `21st-ui-build` | Implement production UI using `.21st` context & 21st catalog | `.agents/skills/21st-ui-build/` (+ 6 mirror copies) | **Installed but unused** (`.21st/design.json` missing) | Context-aware search, framework-native UI build, `21st review` |
| `21st-ui-explore` | Generate & compare 3 structurally distinct UI directions | `.agents/skills/21st-ui-explore/` (+ 6 mirror copies) | **Installed but unused** (`.21st/design.json` missing) | Multi-axis exploration, preview comparison, decision logging |
| `21st-ui-review` | Audit UI for defects, a11y, responsiveness & token drift | `.agents/skills/21st-ui-review/` (+ 6 mirror copies) | **Installed but unused** (`.21st/design.json` missing) | `21st review`, deterministic `--fix`, severity-ranked QA findings |
| `21st-video` | Create & edit product/launch videos via 21st video MCP | `.agents/skills/21st-video/` (+ 6 mirror copies) | **Missing or inaccessible** (requires unconfigured `21st` MCP) | Block search, `video_create_project`, edits, snapshots, variants, export |
| `21st-*` mirrors (`.claude`, `.codex`, `.cursor`, `~/.claude`, `~/.cursor`, `~/.codex`) | Harness-specific copies of the 8 `21st-*` skills | Project `.claude/`, `.codex/`, `.cursor/` & User `~/.*` | **Installed but unused** (48 duplicate copies) | Identical SHA-256 copies of the 8 `21st-*` skills above |
| `@reduxjs/toolkit` skills (8 skills) | Redux Toolkit, slices, RTK Query, side-effects guidance | `frontend/node_modules/@reduxjs/toolkit/skills/` | **Installed but unused** (transitive npm pkg) | Modern Redux setup, state modeling, debugging, RTK Query |
| `add-dark-mode`, `oklch-skill`, `/design-sync` | Dark mode generation & Claude Design sync | Referenced in `21st-design-sync/SKILL.md` | **Referenced only** | Referenced fallback helpers not installed on disk |
| `agy-customizations` | Antigravity customization architecture & authoring guide | `~/.gemini/antigravity/builtin/skills/agy-customizations/` | **Installed and available** (Built-in) | Precedence rules, discovery roots, rules/skills/plugins/hooks/MCP docs |
| `antigravity-guide` | AGY CLI, IDE, 2.0, and Python SDK reference | `~/.gemini/antigravity/builtin/skills/antigravity_guide/` | **Installed and available** (Built-in) | Offline refs + `antigravity.google` markdown doc sitemap |
| `automation` | Create cron-scheduled background sidecars | `~/.gemini/antigravity/builtin/skills/automation/` | **Installed and available** (Built-in, unused) | Interactive 5-turn cron `sidecar.json` generator |
| `conversations` | Manage local AGY conversations over Connect HTTP+JSON | `~/.gemini/antigravity/builtin/skills/conversations/` | **Installed and available** (Built-in) | Create, list, rename, pin, star, archive, delete conversations |
| `generative_ui` | Render interactive HTML/Tailwind widgets inline or as artifacts | `~/.gemini/antigravity/builtin/skills/generative_ui/` | **Installed and available** (Built-in) | Self-contained `<agent-embed>` HTML visualizations |
| `mcp-app-development` | Build/package/debug `ui://` MCP Apps | `~/.gemini/antigravity/builtin/skills/mcp-app-development/` | **Installed and available** (Built-in) | SEP-1865 MCP Apps for chat, side pane, and full-page views |
| `migrate-agent-settings` | Migrate Claude/Codex/Cursor/Gemini configs into an AGY plugin | `~/.gemini/antigravity/builtin/skills/migrate-agent-settings/` | **Installed and available** (Built-in, unused) | Cross-agent discovery & non-destructive plugin bundling |
| `migrate-workflows` | Convert legacy `workflows/*.md` to `skills/*/SKILL.md` | `~/.gemini/antigravity/builtin/skills/migrate-workflows/` | **Installed and available** (Built-in, unused) | Workflow discovery, skill scaffolding, archiving |
| `swarm` (`native_swarm`) | Multi-agent parallel swarm coordinator | `~/.gemini/antigravity/builtin/skills/native_swarm/` | **Configured integration** (`plugins.swarm.enabled: true`) | Shared message board coordination (`swarm`, `post_message`, `read_board`) |
| `permissioned-github` | `gh` CLI and HTTPS `git` permission rules | `~/.gemini/antigravity/builtin/skills/permissioned-github/` | **Installed and available** (Built-in, internal) | Structured GitHub permission escalation |
| `plugin` | Manage Marketplace & local Antigravity plugins | `~/.gemini/antigravity/builtin/skills/plugin/` | **Installed and available** (Built-in) | `GetAllPlugins` RPC, `<plugin-card>` recommendations, plugin creation |
| `run-workflow` | Execute Python multi-agent orchestration scripts | `~/.gemini/antigravity/builtin/skills/run-workflow/` | **Installed and available** (Built-in) | `agent`, `parallel`, `pipeline`, `phase` primitives via `run_workflow` |
| `swarm_monitor`, `swarm_narrator`, `swarm_pane` | Swarm UI Overview, stall monitor & narrator | `~/.gemini/antigravity/builtin/skills/swarm_*/` | **Installed and available** (Built-in, swarm-only) | `plan.json` overview, cron stall recovery, `view.json` narration |
| `ui-plugin-navigation` | Surface `sidecar://` toggle pills for enabled UI panes | `~/.gemini/antigravity/builtin/skills/ui-plugin-navigation/` | **Installed and available** (Built-in) | Sidecar discovery and chat pill links |
| Chrome DevTools MCP | Live browser automation, DOM/CSS, console, network, Lighthouse | `~/.gemini/antigravity/mcp/chrome_devtools/` | **Configured integration** (Built-in via `browser`) | 33 Chrome DevTools & Puppeteer inspection/interaction tools |
| `21st` MCP Server | Remote/local MCP tools for 21st AI, catalog, and video | Referenced in `.agents/skills/21st-*/SKILL.md` | **Referenced only** (not in `mcp_config.json`) | Catalog, AI generation, and `video_*` authoring tools |

### Duplicate & Overlap Analysis
1. **7x Duplication of the 8 `21st-*` skills (`56` copies for `8` skills):**
   - Project-level `.agents/skills/`, `.claude/skills/`, `.codex/skills/`, and `.cursor/skills/` each contain identical copies of the same 8 skills, and user-level `~/.claude/skills/`, `~/.cursor/skills/`, and `~/.codex/skills/` contain 3 more identical copies.
   - Because Antigravity reads `.agents/skills/` natively, the `.claude/`, `.codex/`, and `.cursor/` copies are redundant unless you actively use Claude Code, Codex, and Cursor on this repo.
2. **Functional Overlap Between `21st-*` Skills:**
   - `21st-ui-build` vs `21st-cli-use` vs `21st-ai`: All three cover searching (`21st search`) and generating (`21st generate`) UI; `21st-ui-build` orchestrates the end-to-end production build workflow, `21st-cli-use` is the low-level catalog CLI reference, and `21st-ai` is the sketch/iterate/copy-prompt loop.
   - `21st-design-sync` vs `21st-registry`: Both publish CSS themes (`21st publish-theme`); `21st-design-sync` extracts `:root`/`.dark` tokens from your project's `globals.css`, while `21st-registry` manages the broader publishing lifecycle (components, themes, templates, profile).
   - `21st-ui-explore` vs `21st-ui-build`: Complementary phases (explore 3 directions first, then build the chosen one).
3. **Unused UI Component Libraries in `frontend/components/`:**
   - `frontend/components/ui/` (13 components) and `frontend/components/magicui/` (7 components) exist on disk and compile in TypeScript, but have **0 usages** in `frontend/app/` pages.
4. **Unused Transitive Redux Skills:**
   - The 8 skills inside `frontend/node_modules/@reduxjs/toolkit/skills/` exist solely because `recharts` pulls in `@reduxjs/toolkit`.

---

## 20. Overall Antigravity Project Architecture

HealthVault AI's Antigravity setup currently operates in a **hybrid, partially initialized state**:

1. **Active Layer (What is working today):**
   - **Built-in Antigravity platform:** 16 built-in skills, `swarm` plugin (`swarm_board` sidecar enabled), `run_workflow`, `schedule`, and `browser` subagent backed by **Chrome DevTools MCP (33 tools)**.
   - **Project rules:** `frontend/AGENTS.md` (and `frontend/CLAUDE.md` `@AGENTS.md`) actively enforces Next.js 16 documentation checks before editing frontend code.
   - **Project skills:** 8 `21st-*` skills are discovered via `.agents/skills/` and `@21st-dev/cli` (`^1.18.1`) is installed in `frontend/package.json`.

2. **Dormant / Unwired Layer (Added on `2026-11-28`, not yet integrated):**
   - The `.21st/`, `.agents/`, `.claude/`, `.codex/`, and `.cursor/` directories are **untracked in Git** and have no `.21st/design.json`, `.21st/DESIGN.md`, or `components.json`.
   - `mcp_config.json` at `C:\Users\HP\.gemini\config\mcp_config.json` is **empty (0 bytes)**, so the `21st` MCP server (required for `21st-video` and optional for `21st-ai` / `21st-ui-*`) is not connected.
   - The 20 Origin UI / Magic UI components added to `frontend/components/ui/` and `frontend/components/magicui/` in commit `3124620` are not yet imported by any route in `frontend/app/`.

3. **Architectural Summary & Recommended Next Actions (Optional, Not Executed):**
   - If you use **21st**: run `21st init --design-context` to generate `.21st/design.json` & `.21st/DESIGN.md`, and `21st init --client ...` (or populate `~/.gemini/config/mcp_config.json`) if you want `21st-video` and MCP parity.
   - If you only use **Antigravity** (and not Claude Code/Codex/Cursor): you can keep `.agents/skills/` and ignore/prune the duplicate `.claude/`, `.codex/`, `.cursor/` folders later, and commit `.agents/` + `.21st/skills.lock` (or gitignore them if personal).
   - To leverage the already-added `frontend/components/ui/` and `frontend/components/magicui/` components, wire them into `frontend/app/` pages (and optionally add `components.json` if you want `21st-cli-use` auto-activation).
