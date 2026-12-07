# 02 — Tool Catalogue

**Principle:** Prefer **one tool with modes** over many near-duplicate pages. Counts below are **hubs / pages**, not vanity micro-tools.

**Legend**

- **Phase** — target delivery phase (see `04-roadmap.md`)
- **Feas.** — browser feasibility: `native` | `lib` | `worker` | `wasm` | `limited` (CORS / API limits)
- **★** — differentiator vs typical toolkits

---

## Category overview

| ID | Category | Hubs (approx.) |
| --- | --- | --- |
| `api` | API & Models | 3 |
| `data` | Data formats | 8 |
| `encode` | Encode / Decode | 5 |
| `crypto` | Crypto & Secrets | 8 |
| `text` | Text & Diff | 7 |
| `regex` | Regular expressions | 2 |
| `time` | Time & Schedules | 3 |
| `web` | Web & HTTP | 8 |
| `code` | Code formatters | 5 |
| `css` | CSS & Color | 6 |
| `git` | Git & Versioning | 5 |
| `net` | Network | 4 |
| `mobile` | Mobile | 5 |
| `assets` | Dev assets | 5 |
| `ops` | DevOps & Config | 6 |
| `ref` | References | 4 |
| | **Total hubs** | **~84** |

Expanded “mode” count if listed like Jellykit would be **150+** operations without duplicate routes.

---

## 1. API & Models (`api`) ★

| Slug | Name | Modes / scope | Phase | Feas. |
| --- | --- | --- | --- | --- |
| `api-to-model` | **API → Models** | JSON / cURL / Postman → views + Swift/Kotlin/TS/Zod/SQL + history | 0 | native+lib |
| `blueprint-studio` | **Blueprint Studio** | Schema graph, PNG/SVG export *(may remain tab inside api-to-model)* | 0 | lib |
| `openapi-helper` | **OpenAPI / JSON Schema** | Infer schema from JSON; validate sample vs schema; stub paths | 3 | lib |

*Preserve all existing api2model behavior inside `api-to-model`.*

---

## 2. Data formats (`data`)

| Slug | Name | Modes | Phase | Feas. |
| --- | --- | --- | --- | --- |
| `json-studio` | **JSON Studio** | Format, minify, validate, sort keys, escape/unescape, flatten/unflatten, JSONPath, JSON Schema infer, to CSV/YAML/TOML/XML | 1 | native+lib |
| `json-diff` | **JSON Diff** | Structural diff (order-insensitive option) | 1 | native |
| `yaml-studio` | **YAML Studio** | Format, validate, ⇄ JSON / TOML | 2 | lib |
| `xml-studio` | **XML Studio** | Format, minify, validate, ⇄ JSON | 2 | lib |
| `toml-studio` | **TOML Studio** | Format, ⇄ JSON / YAML | 2 | lib |
| `csv-studio` | **CSV Studio** | Preview, delimiter detect, ⇄ JSON, to SQL INSERT | 2 | native+lib |
| `graphql-formatter` | **GraphQL Formatter** | Format / minify / basic validate | 3 | lib |
| `message-formats` | **Message formats** | Hexdump view, MessagePack/CBOR encode-decode *if deps stay light* | 4 | lib/wasm |

**Merged away (do not ship as separate pages):** JSON Formatter, Minifier, Validator, Escape, Flatten, Sort Keys, JSON→CSV, YAML⇄JSON, etc.

---

## 3. Encode / Decode (`encode`)

| Slug | Name | Modes | Phase | Feas. |
| --- | --- | --- | --- | --- |
| `encode` | **Encode Hub** | Base64 / Base64URL (text+file), URL, HTML entities, Hex, Binary, Octal, Unicode escapes | 1 | native |
| `jwt` | **JWT Toolkit** | Decode, inspect claims/expiry, verify HMAC (user-provided secret), sign HS* *(sign advanced = later)* | 1 | lib |
| `gzip` | **Compression** | Gzip / Deflate compress & decompress (text/files) | 2 | native |
| `qr` | **QR Code** | Encode text/URL/Wi‑Fi; decode from image | 2 | lib |
| `ascii-unicode` | **ASCII / Unicode Inspector** | Tables, code points, UTF-8/16 bytes, invisible chars | 2 | native |

---

## 4. Crypto & Secrets (`crypto`)

| Slug | Name | Modes | Phase | Feas. |
| --- | --- | --- | --- | --- |
| `hash` | **Hash & HMAC** | MD5*, SHA-1/256/384/512, HMAC; file checksum | 1 | native (*MD5 via small lib*) |
| `ids` | **ID Generator** | UUID v4/v7, ULID, NanoID, custom alphabet | 1 | native+lib |
| `password` | **Password & Secrets** | Password generator, strength, random string, secret key (hex/b64) | 1 | native |
| `totp` | **TOTP / OTP** | Generate codes from secret / otpauth; QR for setup | 2 | lib |
| `bcrypt` | **Password Hashing** | bcrypt hash & verify | 2 | lib/wasm |
| `aes` | **Symmetric Encrypt** | AES-GCM encrypt/decrypt (Web Crypto) | 3 | native |
| `keypair` | **Key Pair Generator** | RSA / ECDSA / Ed25519 PEM/JWK/OpenSSH where browser allows | 3 | native+lib |
| `pem-inspect` | **PEM / Certificate Inspect** | Decode PEM/CSR fields (read-only) | 4 | lib |

---

## 5. Text & Diff (`text`)

| Slug | Name | Modes | Phase | Feas. |
| --- | --- | --- | --- | --- |
| `case` | **Case & Slug** | camel / Pascal / snake / kebab / CONSTANT / Title / Sentence / slugify | 1 | native |
| `text-clean` | **Text Cleaner** | Trim, dedupe lines, sort, remove empty, whitespace visualize | 1 | native |
| `text-diff` | **Text Diff** | Side-by-side / unified | 1 | lib |
| `text-stats` | **Text Stats** | Words, chars, bytes, lines, reading time | 1 | native |
| `lorem` | **Lorem Ipsum** | Paragraphs / words / JSON-ish filler | 1 | native |
| `extract` | **Extractors** | URLs, emails, IPs, hashtags from text | 2 | native |
| `markdown` | **Markdown Preview** | Edit + sanitized preview | 2 | lib |

---

## 6. Regular expressions (`regex`)

| Slug | Name | Modes | Phase | Feas. |
| --- | --- | --- | --- | --- |
| `regex` | **Regex Tester** | Match, replace, flags, capture groups, split, escape | 1 | native |
| `regex-library` | **Regex Library** | Curated patterns (email, URL, UUID, semver, etc.) | 1 | native |

---

## 7. Time & Schedules (`time`)

| Slug | Name | Modes | Phase | Feas. |
| --- | --- | --- | --- | --- |
| `timestamp` | **Timestamp Converter** | Unix s/ms, ISO 8601, local/UTC, relative | 1 | native |
| `cron` | **Cron Toolkit** | Explain, next runs, builder | 2 | lib |
| `timezone` | **Timezone Convert** | Same instant across zones | 2 | native |

---

## 8. Web & HTTP (`web`)

| Slug | Name | Modes | Phase | Feas. |
| --- | --- | --- | --- | --- |
| `url` | **URL Toolkit** | Parse, encode/decode, query builder/parser, UTM build/clean | 1 | native |
| `http-client` | **HTTP Client** | Method/headers/body; browser fetch; CORS warnings | 2 | limited |
| `curl-toolkit` | **cURL Toolkit** | Parse cURL; generate fetch/Axios/httpie; ★ feed into API→Models | 1–2 | native |
| `headers-status` | **HTTP Reference** | Status codes + common headers | 1 | native |
| `user-agent` | **User-Agent Parser** | Browser / OS / device | 2 | lib |
| `mime` | **MIME Lookup** | Ext ⇄ MIME | 1 | native |
| `meta-tags` | **Meta Tag Generator** | OG / Twitter / basic SEO tags | 3 | native |
| `basic-auth` | **Basic Auth Header** | Build `Authorization: Basic …` | 1 | native |

---

## 9. Code formatters (`code`)

| Slug | Name | Modes | Phase | Feas. |
| --- | --- | --- | --- | --- |
| `sql-format` | **SQL Formatter** | Format / minify, dialect select | 2 | lib |
| `html-format` | **HTML Formatter** | Format / minify | 2 | lib |
| `css-format` | **CSS Formatter** | Format / minify | 2 | lib |
| `js-format` | **JS/TS Formatter** | Format via Prettier (worker) | 3 | worker |
| `sql-helpers` | **SQL Helpers** | IN-clause builder, CSV/JSON → INSERT | 2 | native |

---

## 10. CSS & Color (`css`)

| Slug | Name | Modes | Phase | Feas. |
| --- | --- | --- | --- | --- |
| `color` | **Color Studio** | Picker; HEX/RGB/HSL/HSV/OKLCH; palette; contrast (WCAG) | 2 | native+lib |
| `gradient` | **Gradient Generator** | Linear / radial / conic CSS | 2 | native |
| `box-shadow` | **Shadow Generator** | Layered `box-shadow` | 2 | native |
| `border-radius` | **Border Radius** | Per-corner CSS | 2 | native |
| `css-units` | **CSS Units** | px⇄rem/em, vw/vh, clamp(), grid snap | 2 | native |
| `type-scale` | **Type Scale** | Modular scale CSS vars | 3 | native |

---

## 11. Git & Versioning (`git`)

| Slug | Name | Modes | Phase | Feas. |
| --- | --- | --- | --- | --- |
| `gitignore` | **.gitignore Generator** | Stack templates compose | 2 | native |
| `commit` | **Conventional Commit** | Type/scope/breaking builder | 2 | native |
| `branch-name` | **Branch Name Generator** | Slug from ticket + title | 2 | native |
| `semver` | **SemVer Toolkit** | Parse, bump, compare, npm range check | 2 | lib |
| `git-cheatsheet` | **Git Cheatsheet** | Common recipes + undo | 2 | native |

---

## 12. Network (`net`)

| Slug | Name | Modes | Phase | Feas. |
| --- | --- | --- | --- | --- |
| `cidr` | **Subnet / CIDR** | Network, broadcast, hosts, split, range→CIDR | 2 | native |
| `ip-convert` | **IP Converter** | IPv4 int/hex/bin; IPv6 compress/expand | 2 | native |
| `mac` | **MAC Tools** | Generate / format / lookup OUI *(static DB subset)* | 3 | native |
| `dns-doh` | **DNS over HTTPS** | Optional lookup via public DoH *(explicit network)* | 4 | limited |

---

## 13. Mobile (`mobile`) ★

| Slug | Name | Modes | Phase | Feas. |
| --- | --- | --- | --- | --- |
| `deeplink` | **Deep Link Builder** | Custom schemes, Universal/App Links helpers, Android intent URI | 3 | native |
| `app-icons` | **App Icon Set** | Export iOS/Android launcher sizes from one image | 3 | lib |
| `store-sizes` | **Store Screenshot Sizes** | Reference + canvas resize helpers | 3 | lib |
| `mobile-json` | **Mobile JSON Helpers** | Quick Swift/Kotlin snippets *(links into API→Models)* | 3 | native |
| `push-payload` | **Push Payload Builder** | APNs / FCM JSON skeletons | 3 | native |

---

## 14. Dev assets (`assets`)

| Slug | Name | Modes | Phase | Feas. |
| --- | --- | --- | --- | --- |
| `favicon` | **Favicon / PWA Icons** | Multi-size from image/letter | 3 | lib |
| `placeholder` | **Placeholder Image** | SVG/PNG size generator | 2 | native |
| `og-image` | **OG Image** | Simple 1200×630 composer (canvas) | 3 | native |
| `image-base64` | **Image ⇄ Base64** | Data URI encode/decode | 1 | native |
| `code-image` | **Code → Image** | Highlighted snippet screenshot | 4 | lib |

---

## 15. DevOps & Config (`ops`)

| Slug | Name | Modes | Phase | Feas. |
| --- | --- | --- | --- | --- |
| `chmod` | **chmod Calculator** | Octal / symbolic / umask | 2 | native |
| `docker-compose` | **Docker Run → Compose** | Convert `docker run` flags | 2 | native |
| `env` | **Env Toolkit** | Parse `.env`, diff, redact, generate `.env.example` | 2 | native |
| `ports` | **Random Port** | Avoid common reserved ports | 1 | native |
| `crontab` | *(see Cron Toolkit)* | — | 2 | — |
| `nginx-htpasswd` | **htpasswd / Basic** | Generate entries *(bcrypt/apr1 where feasible)* | 3 | lib |

---

## 16. References (`ref`)

| Slug | Name | Modes | Phase | Feas. |
| --- | --- | --- | --- | --- |
| `http-status` | *(in HTTP Reference)* | — | 1 | — |
| `keycode` | **Keycode Inspector** | key / code / modifiers | 2 | native |
| `device-info` | **Browser Capability** | Screen, UA, feature flags | 2 | native |
| `ascii-table` | *(in ASCII/Unicode Inspector)* | — | 2 | — |
| `emoji` | **Emoji Picker** | Search + copy codepoints | 3 | native |

---

## Combined / rejected duplicates

| Competitor pages | Our hub |
| --- | --- |
| Base64 Encoder + Decoder + File | `encode` |
| URL Encoder + Decoder + Parser + Query + UTM | `url` |
| 10+ case converters | `case` |
| JSON Formatter/Minifier/Validator/… | `json-studio` |
| UUID + ULID + NanoID | `ids` |
| Hash + HMAC + file checksum | `hash` |
| Color picker + contrast + palette | `color` |
| Cron helper pages | `cron` |
| Separate SQL format + minify | `sql-format` |

---

## Out of catalogue (rejected)

PDF editors, photo editors, invoice/receipt, social caption counters, camera recorder, temperature-only converters, roman numerals-as-primary, NATO alphabet, chronometer-as-core, IBAN/phone as primary product focus (optional later if demanded), full TeX, unrestricted JS playgrounds with network.

---

## Suggested homepage “Most used” seeds

1. API → Models  
2. JSON Studio  
3. Encode Hub  
4. JWT Toolkit  
5. Regex Tester  
6. Timestamp Converter  
7. Hash & HMAC  
8. ID Generator  
9. URL Toolkit  
10. Text Diff  
11. Color Studio  
12. Cron Toolkit  
