import type { ToolCategoryId } from "./types";

/** Visual identity per category — tinted icon tile like Jellykit. */
export const CATEGORY_META: Record<
  ToolCategoryId,
  { icon: string; tint: string; tintFg: string }
> = {
  api: { icon: "Braces", tint: "rgba(5, 150, 105, 0.15)", tintFg: "#059669" },
  data: { icon: "Database", tint: "rgba(37, 99, 235, 0.14)", tintFg: "#2563eb" },
  encode: { icon: "Binary", tint: "rgba(124, 58, 237, 0.14)", tintFg: "#7c3aed" },
  crypto: { icon: "Shield", tint: "rgba(180, 83, 9, 0.14)", tintFg: "#b45309" },
  text: { icon: "Type", tint: "rgba(8, 145, 178, 0.14)", tintFg: "#0891b2" },
  regex: { icon: "Regex", tint: "rgba(219, 39, 119, 0.14)", tintFg: "#db2777" },
  time: { icon: "Clock", tint: "rgba(79, 70, 229, 0.14)", tintFg: "#4f46e5" },
  web: { icon: "Globe", tint: "rgba(14, 165, 233, 0.14)", tintFg: "#0ea5e9" },
  code: { icon: "Code2", tint: "rgba(22, 163, 74, 0.14)", tintFg: "#16a34a" },
  css: { icon: "Palette", tint: "rgba(236, 72, 153, 0.14)", tintFg: "#ec4899" },
  git: { icon: "GitBranch", tint: "rgba(234, 88, 12, 0.14)", tintFg: "#ea580c" },
  net: { icon: "Network", tint: "rgba(100, 116, 139, 0.18)", tintFg: "#64748b" },
  mobile: { icon: "Smartphone", tint: "rgba(99, 102, 241, 0.14)", tintFg: "#6366f1" },
  assets: { icon: "Image", tint: "rgba(13, 148, 136, 0.14)", tintFg: "#0d9488" },
  ops: { icon: "Terminal", tint: "rgba(71, 85, 105, 0.18)", tintFg: "#475569" },
  ref: { icon: "BookOpen", tint: "rgba(161, 98, 7, 0.14)", tintFg: "#a16207" },
};
