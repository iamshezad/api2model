"use client";

import { Coffee } from "lucide-react";

const COFFEE_URL = "https://buymeacoffee.com/iamshezad.dev";

type BuyMeCoffeeButtonProps = {
  collapsed?: boolean;
};

/** Support link for the sidebar footer. */
export function BuyMeCoffeeButton({ collapsed = false }: BuyMeCoffeeButtonProps) {
  return (
    <a
      href={COFFEE_URL}
      target="_blank"
      rel="noopener noreferrer"
      title="Buy me a coffee"
      aria-label="Buy me a coffee"
      className={`mb-0.5 flex cursor-pointer items-center gap-2 rounded-[var(--app-radius-sm)] px-2.5 py-2.5 font-sans text-[12px] text-app-secondary transition-colors hover:bg-[color:var(--app-hover)] hover:text-app-primary ${
        collapsed ? "justify-center px-0" : ""
      }`}
    >
      <Coffee className="h-3.5 w-3.5 shrink-0 text-app-accent" aria-hidden />
      {!collapsed && <span className="truncate">Buy me a coffee</span>}
    </a>
  );
}
