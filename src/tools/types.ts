import type { ComponentType } from "react";

export type ToolCategoryId =
  | "api"
  | "data"
  | "encode"
  | "crypto"
  | "text"
  | "regex"
  | "time"
  | "web"
  | "code"
  | "css"
  | "git"
  | "net"
  | "mobile"
  | "assets"
  | "ops"
  | "ref";

export type ToolMode = {
  id: string;
  label: string;
};

export type ToolCapabilities = {
  /** Fully usable without network once the chunk is loaded */
  offline: boolean;
  /** User-triggered fetch / DoH / etc. */
  needsNetwork?: boolean;
  worker?: boolean;
  wasm?: boolean;
};

export type ToolSample = {
  label: string;
  value: string;
};

export type ToolProps = {
  mode?: string;
};

export type ToolDefinition = {
  id: string;
  name: string;
  description: string;
  category: ToolCategoryId;
  keywords: string[];
  /** lucide-react icon export name */
  icon: string;
  modes?: ToolMode[];
  capabilities: ToolCapabilities;
  samples?: ToolSample[];
  featured?: boolean;
  /** Full-bleed workspace (skips ToolShell chrome) */
  fullscreen?: boolean;
  load: () => Promise<{ default: ComponentType<ToolProps> }>;
};

export type ToolCategory = {
  id: ToolCategoryId;
  label: string;
  description: string;
};
