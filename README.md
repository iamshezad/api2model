# api2model

Transform JSON into readable views and production-ready models. Explore your data as Code, Form, Tree, or Blueprint, then generate Swift, Kotlin, TypeScript/Zod, or SQL models. No sign-up. Your data never leaves your browser.

**Live demo:** [https://api2model.vercel.app/?demo=1](https://api2model.vercel.app/?demo=1) (loads sample JSON)

Built by [Shezad Ahamed](https://iamshezad.github.io/).

---

## Features

### JSON formatter & viewer
- Paste or type JSON and format it in one click
- Inspect with syntax-highlighted **Code**, **Form**, **Text**, or **Tree** views
- Rename keys inline while exploring the structure

### Bring in an API response
- **JSON** — paste or edit a payload, format it, and parse
- **cURL** — paste a curl command, preview method/URL/headers, then execute the request
- **Postman** — import Collection v2.0/v2.1 + optional Environment, resolve `{{variables}}`, load example responses, or fetch live

### Inspect the payload
- **Code** — syntax-highlighted JSON
- **Form** — typed field tree with inline key rename
- **Text** — pretty-printed plain JSON
- **Tree** — expandable property table with key rename
- **Blueprint** — visual schema graph (tables + relations); export as **PNG** or **SVG**

### Generate models
| Platform | Options |
| --- | --- |
| **iOS (Swift)** | Native Codable · Alamofire + ObjectMapper |
| **Android (Kotlin)** | Retrofit + Moshi · Ktor Serialization |
| **Web** | Axios + Zod · Fetch + TypeScript |
| **Database** | SQL `CREATE TABLE` + foreign keys |

Copy generated code with one click.

### Local history
- Auto-saves parsed payloads in this browser (up to 50)
- Rename, reload, or delete entries anytime
- Stored in `localStorage` only — nothing is uploaded

### Other
- Light / dark / system theme
- Fully client-side — works offline after first load (except live API fetches)

---

## How to use

1. Open [api2model.vercel.app](https://api2model.vercel.app) (or run locally).
2. Paste your own JSON to format & view it, or import a cURL / Postman collection.
3. Hit **Parse** (or fetch via cURL / Postman).
4. Explore the payload in Code / Form / Text / Tree / Blueprint.
5. Open **Generate** and pick a platform + framework.
6. Copy the models, or export the blueprint as PNG/SVG.

> Prefer a guided first look? Open the [demo with sample data](https://api2model.vercel.app/?demo=1).

> **Note on live fetch:** cURL Execute and Postman Fetch run from your browser, so the target API must allow CORS. If a request is blocked, paste the JSON response instead.

---

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

```bash
npm run build   # production build
npm start       # serve production build
npm run lint    # eslint
```

---

## Tech stack

- [Next.js](https://nextjs.org) 16 · React 19 · TypeScript
- [Zustand](https://zustand-demo.pmnd.rs) (state + `localStorage` persist)
- [Zod](https://zod.dev) · [Tailwind CSS](https://tailwindcss.com) 4
- [@xyflow/react](https://reactflow.dev) (Blueprint Studio)
- [html-to-image](https://github.com/bubkoo/html-to-image) (PNG/SVG export)

---

## Privacy

api2model does not collect accounts, telemetry, or server-side history. Payloads and generated code are processed in your browser and optionally saved to local storage on that device only.

---

## Contributing

Issues and pull requests are welcome. For larger changes, open an issue first so we can align on direction.

---

## License

MIT
