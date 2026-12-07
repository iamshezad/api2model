# 01 — Competitive Research

Sources reviewed: **Jellykit**, **DevToys**, **IT-Tools**, **CyberChef**, plus patterns from common “dev utils” sites (Transformers, Online Tools, etc.).

---

## Positioning map

| Product | Strength | Weakness for our goal |
| --- | --- | --- |
| **Jellykit** | Excellent UX, local-first, search, huge catalogue | Inflates count with PDF/social/business/image suites; many near-duplicate pages (separate Base64 encode vs decode, many case converters) |
| **DevToys** | Smart clipboard detection, tight everyday set (~30 core), offline desktop | Not web-native by default; smaller built-in set |
| **IT-Tools** | Clean category registry, open source, ~80–90 solid tools | Some niche tools; weaker unique differentiators |
| **CyberChef** | Recipe chaining, extreme depth (encoding/crypto/forensics) | Steep UX; not “open → paste → copy” for most users |

**Our wedge:** Everyday developer utilities + **unique API→Models / Blueprint / Postman-cURL workspace**, privacy-first, combined multi-mode tools (quality over page count), web-native bookmarkable URLs.

---

## What developers actually use daily

High-frequency clusters (appear across all competitors + real workflows):

1. **JSON** — format, validate, diff, path, convert
2. **Encode / decode** — Base64, URL, HTML, Unicode
3. **JWT / tokens** — decode, inspect claims, expiry
4. **Hashes / UUIDs / secrets**
5. **Regex** — test, replace, explain/library
6. **Timestamps / cron**
7. **SQL / YAML / XML / HTML / CSS** formatters
8. **Text** — case, slug, diff, clean
9. **Colors / CSS units / contrast**
10. **URL / query / headers / status codes**
11. **Git / SemVer / .gitignore** helpers
12. **Networking** — IP/CIDR, User-Agent (read-only)
13. **Mobile** — deeplinks, icon sizes, store assets (lightweight)
14. **Codegen from samples** — TS/Swift/Kotlin/SQL (**our existing edge**)

---

## Jellykit lessons (UX only)

Adopt:

- Instant search + keyboard shortcut
- Category rail + favorites / recent
- Local badge / “nothing uploaded” clarity
- Side-by-side I/O and one-click copy
- Shareable per-tool URLs

Avoid copying:

- PDF / photo / invoice / social marketing suites (out of scope)
- Dozens of one-way duplicate pages for encode vs decode / each case style
- Card-heavy marketing dashboard clutter
- Inflating tool counts for vanity

---

## Gaps competitors miss (differentiators)

| Opportunity | Notes |
| --- | --- |
| **API → Models + Blueprint** | Already built — flagship tool |
| **Postman + cURL → models** | Rare in toolkits |
| **Smart paste / detect** | DevToys-style: detect JWT / JSON / Base64 / UUID / URL / cURL |
| **Multi-mode hubs** | e.g. one Encode tool, one JSON Studio, one ID Generator |
| **Mobile engineer pack** | Deep links, intent URIs, store icon set export, URL schemes |
| **OpenAPI / JSON Schema helpers** | Infer schema, sample → types (beyond TS-only) |
| **Env / dotenv tools** | Parse, compare, redact, generate `.env.example` |
| **Har / fetch → cURL** | Reverse of common converters |
| **GraphQL** | Format, minify, basic validation |
| **Certificate / PEM inspect** | Read-only PEM/CSR decode (WebCrypto where possible) |
| **ASCII / Unicode inspector** | Combined, not 8 separate tools |
| **Clipboard history of tool outputs** | Local-only, opt-in |

---

## Explicit exclusions (non-goals)

- Full IDE / playgrounds that execute arbitrary network JS without sandbox policy
- Database admin / query runners against remote DBs
- API management platforms (collections sync, team workspaces)
- Heavy PDF editing suites
- Social/content marketing image factories
- Business invoicing / receipts
- Cloud AI features
- Accounts, tracking, mandatory uploads

---

## Quality bar

Every shipped tool must:

1. Run in-browser for compatible operations  
2. Have real processing (no placeholders)  
3. Include sample input + copy/download  
4. Have automated unit tests for core logic  
5. Prefer **modes inside one tool** over duplicate routes  
