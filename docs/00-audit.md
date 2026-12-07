# 00 — Existing Application Audit

**Date:** 2026-12-07  
**Repo:** api2model (Next.js 16 / React 19 / TypeScript / Tailwind 4 / Zustand)

---

## Product today

A single-purpose workspace: **JSON → inspect → generate models**, with cURL/Postman import paths. Privacy-first, client-only.

| Surface | Status |
| --- | --- |
| JSON paste / format / clear | ✅ |
| cURL parse + browser fetch | ✅ (CORS-limited) |
| Postman Collection + Environment | ✅ |
| Views: Code, Form, Text, Tree | ✅ |
| Blueprint Studio (React Flow + PNG/SVG) | ✅ |
| Generate: Swift / Kotlin / TS+Zod / SQL | ✅ |
| Local history (≤50) | ✅ |
| Light / dark / system theme | ✅ |
| `?demo=1` sample load | ✅ |
| Automated tests | ❌ |
| PWA / offline shell | ❌ |
| Multi-tool navigation / registry | ❌ |
| SEO beyond basic metadata | ⚠️ minimal |

---

## Architecture strengths (keep)

1. **Clear data flow** — `SourceConsole` → `parseAndBuild` → blueprint → views / generators.
2. **Logic already separated from UI** for parsers (`curlParser`, `postmanParser`, `jsonParse`, `blueprint`, `generators`).
3. **Typed Zustand stores** with selective persist.
4. **Theme tokens** in `globals.css` (warm surfaces + green accent after restyle).
5. **No backend / no auth** — ideal base for a browser toolkit.
6. **Alias `@/*`** and App Router page already thin (`page.tsx` → `AppCanvas`).

---

## Architecture gaps (for toolkit scale)

| Gap | Risk if ignored |
| --- | --- |
| Everything lives on `/` as one canvas | Cannot deep-link tools; no scalable IA |
| No tool registry | Adding N tools will create ad-hoc routes/components |
| Heavy deps always in main graph (`@xyflow/react`, generators UI) | Bundle size explodes with more tools |
| No shared editor / I/O chrome | Every tool reinventing paste/copy/download |
| No command palette / search | Poor discovery once tool count > ~15 |
| No favorites / recent tools | UX lag vs Jellykit / IT-Tools |
| No Vitest/Playwright (or similar) | Correctness unenforceable at catalogue scale |
| CORS fetches mixed into “local” story | Privacy messaging must stay precise |
| Next 16 docs diverge from training data | Read `node_modules/next/dist/docs/` before App Router changes (`AGENTS.md`) |

---

## File map (current)

```
src/app/                 layout, page, globals.css
src/components/
  input/SourceConsole.tsx
  layout/AppCanvas.tsx, HistoryPanel.tsx
  output/ BlueprintPanel, BlueprintStudio, ModelFactory*, views/*, nodes/
  shared/ BrandLogo, AboutModal
  ui/ Theme*, Modal
src/lib/  parsers, blueprint*, generators, samples, highlight
src/store/ useAppStore, useThemeStore
```

---

## Migration principle

**Do not rebuild.** Wrap the existing workspace as the first registered tool:

- Slug: `api-to-model` (or keep `/` redirect → that tool)
- Preserve store keys `api2model-storage` / `api2model-theme` for continuity
- Extract shared chrome (copy/paste/clear, split editors) only where it does not regress current UX
- Lazy-load Blueprint Studio and model generators

---

## Constraints to communicate in product

1. Live HTTP from the browser is subject to **CORS**.
2. Sensitive inputs are **not uploaded**; favorites/history are **opt-in** and local.
3. Some tools need Web Crypto / Workers / WASM; degrade gracefully with clear errors.
4. No external AI; no mandatory accounts.
