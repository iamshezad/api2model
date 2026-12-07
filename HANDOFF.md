# api2model — Project Handoff

**Live:** https://api2model.vercel.app  
**Demo:** https://api2model.vercel.app/?demo=1  
**GitHub:** https://github.com/iamshezad/api2model  
**Author:** [Shezad Ahamed](https://iamshezad.dev)  
**License:** MIT

---

## What this is

A **browser-only** tool that turns API JSON into readable views and production-ready models. No sign-up. Payloads stay on the user’s device (except when they deliberately run a live fetch).

---

## What’s included

### 1. Input sources
| Input | What it does |
| --- | --- |
| **JSON** | Paste / edit / format / clear a payload |
| **cURL** | Paste a curl command, preview method/URL/headers, execute fetch |
| **Postman** | Import Collection v2.0/v2.1 + Environment, resolve `{{variables}}`, load example responses, or fetch live |

### 2. Inspection views
| View | What it does |
| --- | --- |
| **Code** | Syntax-highlighted JSON |
| **Form** | Typed field tree with inline key rename |
| **Text** | Pretty-printed plain JSON |
| **Tree** | Expandable property / value table with key rename |
| **Blueprint** | Visual schema graph (tables + relations); export **PNG** or **SVG** |

### 3. Model generation
| Platform | Options |
| --- | --- |
| **iOS (Swift)** | Native Codable · Alamofire + ObjectMapper |
| **Android (Kotlin)** | Retrofit + Moshi · Ktor Serialization |
| **Web** | Axios + Zod · Fetch + TypeScript |
| **Database** | SQL `CREATE TABLE` + foreign keys |

One-click copy of generated code.

### 4. Local history
- Auto-saves parsed payloads in this browser (up to **50**)
- Rename, reload, or delete entries
- Stored in `localStorage` only — nothing uploaded

### 5. Theme & chrome
- Light / dark / system theme
- Privacy “Local” badge + status footer
- About modal + “Try with sample data”
- Demo via `?demo=1`

### 6. Privacy / runtime model
- Fully **client-side** (Next.js App Router UI only)
- No auth, no backend API routes, no telemetry
- Works offline after first load (live fetches still need network + CORS)

---

## Tech stack

- **Next.js 16** · **React 19** · **TypeScript**
- **Zustand** (state + `localStorage` persist)
- **Zod** · **Tailwind CSS 4**
- **@xyflow/react** (Blueprint Studio)
- **html-to-image** (PNG/SVG export)
- **lucide-react** (icons)

---

## How to run

```bash
npm install
npm run dev      # http://localhost:3000
npm run build
npm start
npm run lint
```

No `.env` required.

---

## Repo map (important paths)

```
src/
  app/                 layout, page, globals.css
  components/
    input/             SourceConsole (JSON | cURL | Postman)
    layout/            AppCanvas, HistoryPanel
    output/            BlueprintPanel, views, BlueprintStudio, ModelFactory
    shared/            BrandLogo, AboutModal
    ui/                ThemeProvider, ThemeToggle, Modal
  lib/                 parsers, blueprint, generators, sample payload
  store/               useAppStore, useThemeStore
```

---

## Data flow

```
JSON / cURL / Postman
        ↓
  parseAndBuild → blueprint tree
        ↓
  Views + Blueprint Studio
        ↓
  Generate → Swift / Kotlin / TS / SQL
        ↓
  Auto-save to local history
```

**Persist keys**
- `api2model-storage` — payload, blueprint, history
- `api2model-theme` — appearance preference

---

## Key source files

| Area | File |
| --- | --- |
| App shell | `src/components/layout/AppCanvas.tsx` |
| Input console | `src/components/input/SourceConsole.tsx` |
| Output panel | `src/components/output/BlueprintPanel.tsx` |
| Generators | `src/lib/generators.ts` |
| Blueprint logic | `src/lib/blueprint.ts`, `src/lib/blueprintSchema.ts` |
| cURL / Postman | `src/lib/curlParser.ts`, `src/lib/postmanParser.ts` |
| App state | `src/store/useAppStore.ts` |
| Theme | `src/store/useThemeStore.ts` |
| Sample / demo | `src/lib/samplePayload.ts` |

---

## Known constraints

1. **CORS** — cURL Execute and Postman Fetch run in the browser; blocked APIs need a pasted JSON response instead.
2. **Next 16** — APIs/conventions may differ from older Next; see `AGENTS.md` and `node_modules/next/dist/docs/`.
3. **`?demo=1`** — loads sample once after hydration, then removes the query so a normal refresh keeps session state.
4. **Blueprint arrays** — schema inference uses the first array item; mixed shapes may be incomplete.
5. No automated test suite beyond `lint` / `build`.

---

## Recent UI work (local, may be uncommitted)

- Jellykit-inspired warm paper/ink surfaces, soft borders, radius, status chrome
- **Accent kept green** (`#059669` / `#34d399`)
- **Logo kept** as mono `api`**`2`**`model` (no new mark)

---

## Quick share links

- Product: https://api2model.vercel.app  
- Demo: https://api2model.vercel.app/?demo=1  
- Source: https://github.com/iamshezad/api2model  
