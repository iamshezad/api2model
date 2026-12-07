# 03 — Architecture & UX

---

## Goals

- Scale to **~80+ tool hubs** without collapsing performance or DX.
- Preserve **api-to-model** 100%.
- Privacy-first: processing in-browser; no telemetry; opt-in local prefs only.
- UX: open → find → input → result → copy/download.

---

## High-level shape

```
┌──────────────────────────────────────────────────────────┐
│ Shell: sidebar · ⌘K palette · theme · Local badge        │
├────────────┬─────────────────────────────────────────────┤
│ Categories │  Tool host (/tools/[slug])                  │
│ Favorites  │  ┌─────────────┬─────────────────────────┐  │
│ Recent     │  │ Input pane  │ Output pane             │  │
│ Search     │  │ + actions   │ + copy/download         │  │
│            │  └─────────────┴─────────────────────────┘  │
└────────────┴─────────────────────────────────────────────┘
```

**Home `/`:** search-first launcher (not a metric dashboard).  
**Tool `/tools/[slug]`:** shareable URL; optional `?mode=` for hubs.

---

## Tool registry (typed)

```ts
// src/tools/types.ts (planned)
type ToolCategoryId =
  | "api" | "data" | "encode" | "crypto" | "text" | "regex"
  | "time" | "web" | "code" | "css" | "git" | "net"
  | "mobile" | "assets" | "ops" | "ref";

type ToolDefinition = {
  id: string;                 // slug
  name: string;
  description: string;
  category: ToolCategoryId;
  keywords: string[];         // fuzzy search
  icon: string;               // lucide name or component key
  modes?: { id: string; label: string }[];
  capabilities: {
    offline: boolean;
    needsNetwork?: boolean;   // fetch/DoH — disclose in UI
    worker?: boolean;
    wasm?: boolean;
  };
  samples?: { label: string; value: string }[];
  // Lazy UI entry
  load: () => Promise<{ default: React.ComponentType<ToolProps> }>;
  // Pure logic for tests (optional path)
  logic?: () => Promise<Record<string, unknown>>;
};
```

**Index:** `src/tools/registry.ts` exports `tools`, `toolsByCategory`, `getTool(id)`.  
**Search:** fuse-like fuzzy over `name + keywords + description` (small dependency or in-house).

---

## Routing (Next.js 16 App Router)

Proposed:

| Route | Role |
| --- | --- |
| `/` | Launcher / search / favorites / recent |
| `/tools/[slug]` | Tool host |
| `/tools/api-to-model` | Existing AppCanvas experience |
| `/category/[id]` | Optional category listing |
| `/privacy` | Local-processing policy |

**Redirects:** keep existing bookmarks — e.g. old `/?demo=1` → `/tools/api-to-model?demo=1`.

> Before implementing routes, read `node_modules/next/dist/docs/` (`AGENTS.md`).

---

## Shared UI primitives

| Primitive | Responsibility |
| --- | --- |
| `ToolShell` | Title, modes tabs, local badge, sample, shortcuts help |
| `SplitEditors` | Input / output (stack on mobile) |
| `EditorActions` | Paste, Clear, Copy, Download, Swap |
| `AutoRun` | Debounced process-on-change |
| `ValidationBanner` | Structured errors |
| `CommandPalette` | ⌘/Ctrl+K |
| `ToolSidebar` | Categories, collapse, favorites |

Visual identity: **keep warm paper/ink + green accent** (current restyle); avoid purple glow dashboards and card grids. Brand mark stays mono `api2model` until a product rename is decided.

**Open decision:** product name — keep **api2model** as umbrella vs new toolkit name with api2model as flagship tool. Plan assumes umbrella evolves; flagship slug stays `api-to-model`.

---

## Processing layer

```
UI (tool page)
  → hooks/useToolRunner (debounce, abort, errors)
    → lib/tools/<id>/*.ts   // pure functions
      → optional Worker / WASM bridge
```

Rules:

1. **No business logic in React components** beyond wiring.
2. **Every pure module** has unit tests (`vitest` recommended).
3. Heavy deps (`prettier`, `@xyflow/react`, image codecs, bcrypt WASM) loaded **only inside** that tool’s `load()`.
4. Prefer **Web Crypto** over npm crypto where possible.
5. Network tools must render an explicit **“leaves this device”** warning.

---

## State

| Store | Scope |
| --- | --- |
| `useThemeStore` | Keep |
| `useAppStore` | Keep for api-to-model only |
| `useToolkitStore` (new) | favorites[], recent[], sidebarCollapsed, lastModes — localStorage, **no input payloads by default** |
| Per-tool ephemeral state | React state / URL `mode` |

Sensitive inputs: **never** persisted unless a tool offers an explicit “Save locally” (api-to-model history remains opt-in for that tool).

---

## Performance

- Route-level and tool-level `dynamic()` / `lazy()` splits  
- Prefetch tool chunk on sidebar hover  
- Virtualize long category lists if needed  
- Workers for: Prettier, large JSONPath, image batch, bcrypt  
- Cap JSON highlight / tree render for huge payloads (existing risk)

---

## Offline & SEO

**PWA (Phase 5+):**

- Web app manifest + service worker caching shell + visited tool chunks  
- Clear “works offline for local tools” messaging  

**SEO:**

- Per-tool `generateMetadata` (title, description, canonical)  
- Static params from registry for SSG/ISR where Next 16 allows  
- JSON-LD `SoftwareApplication` on home  
- Sitemap of all tool URLs  

---

## Testing strategy

| Layer | Tool |
| --- | --- |
| Unit (every `lib/tools/**`) | Vitest |
| Registry integrity | Vitest (unique slugs, loaders resolve) |
| Component smoke | Vitest + Testing Library (palette, shell) |
| E2E critical paths | Playwright: search → open tool → sample → copy; api-to-model demo |

CI: `lint` + `test` + `build` on PR.

---

## Privacy UI contract

Every tool header shows one of:

- **Local** — fully offline-capable  
- **Local · optional network** — user-triggered fetch only  

Footer/privacy page lists: no accounts, no telemetry, no automatic uploads, no cloud AI.

---

## Migration steps for existing app (Phase 0)

1. Introduce registry + shell without removing `/` behavior.  
2. Move `AppCanvas` under `/tools/api-to-model`.  
3. Redirect `/` temporarily to launcher **or** to api-to-model (config flag during transition).  
4. Extract shared `EditorActions` gradually; do not big-bang rewrite SourceConsole.  
5. Lazy-load Blueprint Studio + ModelFactory modal.  
