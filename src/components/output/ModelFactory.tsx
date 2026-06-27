"use client";

import { useMemo, useState, useEffect } from "react";
import { Copy, Check } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import {
  generateSwift,
  generateSwiftObjectMapper,
  generateKotlin,
  generateKotlinRetrofitMoshi,
  generateTypeScript,
  generateAxiosZod,
  generateSql,
  type IosFramework,
  type AndroidFramework,
  type WebFramework,
} from "@/lib/generators";

type Platform = "ios" | "android" | "web" | "database";

interface ModelFactoryProps {
  platform: Platform;
}

const IOS_OPTIONS: { value: IosFramework; label: string }[] = [
  { value: "native_codable", label: "Native Codable" },
  { value: "alamofire_objectmapper", label: "Alamofire + ObjectMapper" },
];

const ANDROID_OPTIONS: { value: AndroidFramework; label: string }[] = [
  { value: "retrofit_moshi", label: "Retrofit + Moshi" },
  { value: "ktor_serialization", label: "Ktor Serialization" },
];

const WEB_OPTIONS: { value: WebFramework; label: string }[] = [
  { value: "axios_zod", label: "Axios + Zod" },
  { value: "fetch_typescript", label: "Fetch + TypeScript" },
];

const SELECT_CLASS =
  "rounded border border-zinc-800 bg-app-elevated px-2 py-1 font-mono text-[10px] text-app-secondary outline-none transition-colors hover:border-zinc-600 focus:border-[color:var(--app-accent)] focus:text-app-primary";

export function ModelFactory({ platform }: ModelFactoryProps) {
  const [iosFramework, setIosFramework] = useState<IosFramework>("native_codable");
  const [androidFramework, setAndroidFramework] =
    useState<AndroidFramework>("retrofit_moshi");
  const [webFramework, setWebFramework] = useState<WebFramework>("axios_zod");
  const [origin, setOrigin] = useState<string | null>(null);

  useEffect(() => {
    setOrigin(window.location.origin);
  }, []);

  const parsedBlueprint = useAppStore((s) => s.parsedBlueprint);
  const isPremium = useAppStore((s) => s.isPremium);

  const generateOptions = useMemo(
    () => (origin ? { origin } : undefined),
    [origin]
  );

  const code = useMemo(() => {
    if (!parsedBlueprint) return "";
    switch (platform) {
      case "ios":
        return iosFramework === "native_codable"
          ? generateSwift(parsedBlueprint, generateOptions)
          : generateSwiftObjectMapper(parsedBlueprint, generateOptions);
      case "android":
        return androidFramework === "retrofit_moshi"
          ? generateKotlinRetrofitMoshi(parsedBlueprint, generateOptions)
          : generateKotlin(parsedBlueprint, generateOptions);
      case "web":
        return webFramework === "axios_zod"
          ? generateAxiosZod(parsedBlueprint, generateOptions)
          : generateTypeScript(parsedBlueprint, generateOptions);
      case "database":
        return generateSql(parsedBlueprint, generateOptions);
      default:
        return "";
    }
  }, [
    parsedBlueprint,
    platform,
    iosFramework,
    androidFramework,
    webFramework,
    generateOptions,
  ]);

  const lineCount = useMemo(() => {
    const lines = code.split("\n");
    return Math.max(lines.length, 1);
  }, [code]);

  const frameworkConfig = useMemo(() => {
    switch (platform) {
      case "ios":
        return {
          label: "iOS Framework",
          value: iosFramework,
          options: IOS_OPTIONS,
          onChange: (v: string) => setIosFramework(v as IosFramework),
        };
      case "android":
        return {
          label: "Android Framework",
          value: androidFramework,
          options: ANDROID_OPTIONS,
          onChange: (v: string) => setAndroidFramework(v as AndroidFramework),
        };
      case "web":
        return {
          label: "Web Framework",
          value: webFramework,
          options: WEB_OPTIONS,
          onChange: (v: string) => setWebFramework(v as WebFramework),
        };
      default:
        return null;
    }
  }, [platform, iosFramework, androidFramework, webFramework]);

  return (
    <div className="flex h-full flex-col">
      <div className="flex shrink-0 items-center justify-end gap-2 border-b border-app px-4 py-2">
        {isPremium && <CopyButton code={code} />}
      </div>

      {frameworkConfig && (
        <div className="flex shrink-0 items-center gap-2 border-b border-app bg-app-panel px-4 py-1.5">
          <span className="font-mono text-[10px] text-app-muted">
            {frameworkConfig.label}
          </span>
          <select
            value={frameworkConfig.value}
            onChange={(e) => frameworkConfig.onChange(e.target.value)}
            className={SELECT_CLASS}
          >
            {frameworkConfig.options.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      )}

      <div className="relative flex min-h-0 flex-1">
        {!parsedBlueprint ? (
          <div className="flex flex-1 items-center justify-center font-mono text-xs text-app-muted">
            Models appear after JSON is parsed
          </div>
        ) : (
          <>
            <div
              className="console-scroll shrink-0 overflow-hidden border-r border-app bg-app-elevated py-3 pr-2 pl-3 text-right font-mono text-[11px] leading-[1.625rem] text-app-muted select-none"
              aria-hidden
            >
              {Array.from({ length: lineCount }, (_, i) => (
                <div key={i}>{i + 1}</div>
              ))}
            </div>
            <pre className="console-scroll flex-1 overflow-auto py-3 pr-4 pl-3 font-mono text-[12px] leading-[1.625rem] text-app-primary">
              <code>{code}</code>
            </pre>
          </>
        )}
      </div>
    </div>
  );
}

function CopyButton({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(t);
  }, [copied]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
    } catch {
      /* clipboard denied */
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      disabled={!code}
      className="btn-secondary flex items-center gap-1.5 rounded-md border px-2.5 py-1 font-mono text-[11px] transition-all hover:border-[color:var(--app-accent)] hover:text-app-accent disabled:opacity-40"
    >
      {copied ? (
        <>
          <Check className="h-3.5 w-3.5 text-app-accent" />
          Copied
        </>
      ) : (
        <>
          <Copy className="h-3.5 w-3.5" />
          Copy
        </>
      )}
    </button>
  );
}
