# 04 — Phased Implementation Roadmap

**Rule:** No placeholder tools. A tool ships only when logic + UI + tests + sample are done.

---

## Phase 0 — Foundation (platform)

**Goal:** Toolkit shell that hosts the existing product without regressions.

Deliverables:

- [x] `docs/` plan approved (this folder)
- [x] Tool registry types + empty categories
- [x] App shell: sidebar, home launcher, ⌘K palette stub
- [x] Route `/tools/[slug]` + register **`api-to-model`** (full existing AppCanvas)
- [x] Redirects for `/?demo=1`
- [x] Favorites / recent store (no payload storage)
- [x] Shared primitives: `ToolShell`, `SplitEditors`, `EditorActions`
- [x] Vitest harness + registry smoke tests
- [x] Preserve theme tokens (warm + green) and BrandLogo

**Exit criteria:** Existing api2model UX reachable at `/tools/api-to-model`; home searchable shell live. ✅

---

## Phase 1 — Daily drivers ✅

Ship the tools developers open multiple times per day.

| Priority | Tools |
| --- | --- |
| P0 | `json-studio`, `json-diff`, `encode`, `jwt`, `regex` + `regex-library` |
| P0 | `timestamp`, `hash`, `ids`, `password`, `case`, `text-clean`, `text-diff` |
| P1 | `url`, `headers-status`, `mime`, `basic-auth`, `text-stats`, `lorem`, `ports`, `image-base64` |

Also: fuzzy search quality, keyboard shortcuts doc overlay, auto-run defaults.

**Exit criteria:** ≥15 hubs live, each with unit tests; Lighthouse performance budget set.  
**Shipped:** 22 hubs total (incl. `api-to-model`); 22 unit tests green; SSG for all tool routes.

---

## Phase 2 — Formatters, web, git, ops, color

| Area | Tools |
| --- | --- |
| Data | `yaml-studio`, `xml-studio`, `toml-studio`, `csv-studio` |
| Code | `sql-format`, `sql-helpers`, `html-format`, `css-format`, `gzip` |
| Web | `http-client` (CORS UX), `curl-toolkit`, `user-agent` |
| Text | `markdown`, `extract`, `ascii-unicode`, `qr`, `totp` |
| Time | `cron`, `timezone` |
| CSS | `color`, `gradient`, `box-shadow`, `border-radius`, `css-units` |
| Git/Ops | `gitignore`, `commit`, `branch-name`, `semver`, `git-cheatsheet`, `chmod`, `docker-compose`, `env` |
| Net | `cidr`, `ip-convert` |
| Crypto | `bcrypt` |
| Assets | `placeholder` |
| Ref | `keycode`, `device-info` |

**Exit criteria:** Category coverage complete for core web/backend/devops; HTTP tools clearly labeled for network use.

---

## Phase 3 — Mobile, assets, schema, polish hubs

- `openapi-helper`, `graphql-formatter`, `js-format` (Prettier worker)
- Mobile pack: `deeplink`, `app-icons`, `store-sizes`, `mobile-json`, `push-payload`
- Assets: `favicon`, `og-image`, `meta-tags`
- Crypto: `aes`, `keypair`
- `type-scale`, `mac`, `nginx-htpasswd`, `emoji`

**Exit criteria:** Mobile engineers have a clear category; OpenAPI helper complements API→Models.

---

## Phase 4 — Advanced / optional depth

- `message-formats`, `pem-inspect`, `dns-doh`, `code-image`
- Smart clipboard detection on home (“Suggested tool”)
- Cross-tool “Send to API→Models” actions
- Performance pass on large JSON

---

## Phase 5 — Product hardening

- PWA / offline caching for local tools  
- Full SEO: metadata, sitemap, OG per tool  
- Playwright critical paths in CI  
- Privacy page + in-tool capability badges  
- Bundle analysis; dependency allowlist  
- Decide product naming / domain strategy  
- Update `HANDOFF.md` + README for toolkit positioning  

---

## Dependency policy (preliminary)

| Need | Prefer |
| --- | --- |
| Fuzzy search | tiny fuse clone or `fuse.js` |
| YAML | `yaml` |
| TOML | `@iarna/toml` or `smol-toml` |
| XML | lightweight parser; avoid huge DOM libs |
| Diff | `diff` / `diff2html` carefully tree-shaken |
| SQL format | `sql-formatter` |
| Prettier | worker dynamic import only |
| QR | `qrcode` + decoder lib only in `qr` tool |
| bcrypt | audited WASM/lib, lazy |
| UUID v7 / ULID / NanoID | small dedicated libs |
| Markdown | `markdown-it` + sanitize |

No new deps without: size note, lazy boundary, license check.

---

## Risk register

| Risk | Mitigation |
| --- | --- |
| Scope explosion | Phase gates; merge modes; reject non-dev tools |
| Bundle bloat | Per-tool code splitting; budget CI |
| CORS confusion | Capability badges; never call network tools “fully offline” |
| Next 16 API drift | Read official docs before routing/PWA work |
| Regressing api-to-model | Phase 0 exit tests; keep dedicated store |
| Incomplete tools | Hard rule: no placeholders |

---

## Review checklist (before coding)

- [ ] Catalogue categories/priorities approved  
- [ ] Product name decision (keep api2model vs rename)  
- [ ] Home redirect strategy during Phase 0  
- [ ] Vitest vs alternatives accepted  
- [ ] Confirm exclusions (PDF/social/business)  
- [ ] Confirm mobile pack priority vs Phase 2 depth  

**Do not start Phase 0 implementation until this plan is accepted.**
