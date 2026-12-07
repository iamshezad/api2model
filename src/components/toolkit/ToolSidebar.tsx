"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Home,
  Search,
  Star,
} from "lucide-react";
import { TOOL_CATEGORIES } from "@/tools/categories";
import { CATEGORY_META } from "@/tools/categoryMeta";
import { getTool, getToolsByCategory, tools } from "@/tools/registry";
import { useToolkitStore } from "@/store/useToolkitStore";
import { ToolkitIcon } from "@/components/toolkit/icons";
import { BuyMeCoffeeButton } from "@/components/shared/BuyMeCoffeeButton";

type ToolSidebarProps = {
  onOpenSearch: () => void;
};

export function ToolSidebar({ onOpenSearch }: ToolSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const collapsed = useToolkitStore((s) => s.sidebarCollapsed);
  const toggleSidebar = useToolkitStore((s) => s.toggleSidebar);
  const setSidebarCollapsed = useToolkitStore((s) => s.setSidebarCollapsed);
  const favorites = useToolkitStore((s) => s.favorites);
  const recordRecent = useToolkitStore((s) => s.recordRecent);
  const expandedCategories = useToolkitStore((s) => s.expandedCategories);
  const toggleCategory = useToolkitStore((s) => s.toggleCategory);
  const ensureCategoryOpen = useToolkitStore((s) => s.ensureCategoryOpen);

  const activeToolId = pathname.startsWith("/tools/")
    ? pathname.slice("/tools/".length).split("/")[0]
    : null;
  const activeTool = activeToolId ? getTool(activeToolId) : undefined;

  useEffect(() => {
    if (activeTool) ensureCategoryOpen(activeTool.category);
  }, [activeTool, ensureCategoryOpen]);

  const favoriteTools = favorites.map((id) => getTool(id)).filter(Boolean);

  const populatedCategories = TOOL_CATEGORIES.filter(
    (c) => getToolsByCategory(c.id).length > 0
  );

  /** Collapsed rail: open labels so the section is readable */
  const openSectionFromCollapsed = (categoryId: (typeof populatedCategories)[number]["id"]) => {
    ensureCategoryOpen(categoryId);
    setSidebarCollapsed(false);
    if (pathname === "/") {
      router.push(`/#category-${categoryId}`);
    }
  };

  return (
    <aside
      className={`flex h-full shrink-0 flex-col border-r border-app bg-app-panel transition-[width] duration-200 ${
        collapsed ? "w-14" : "w-[260px]"
      }`}
    >
      <div className="flex h-14 shrink-0 items-center justify-between gap-1 border-b border-app px-2.5">
        {!collapsed && (
          <Link
            href="/"
            className="truncate px-1.5 font-mono text-sm font-semibold tracking-tight text-app-primary"
          >
            api<span className="text-app-accent">2</span>model
          </Link>
        )}
        <button
          type="button"
          onClick={toggleSidebar}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className={`cursor-pointer rounded-[var(--app-radius-sm)] p-2.5 text-app-muted transition-colors hover:bg-[color:var(--app-hover)] hover:text-app-primary ${
            collapsed ? "mx-auto" : ""
          }`}
        >
          {collapsed ? (
            <ChevronRight className="h-4 w-4" />
          ) : (
            <ChevronLeft className="h-4 w-4" />
          )}
        </button>
      </div>

      <div className="shrink-0 border-b border-app p-2.5">
        <button
          type="button"
          onClick={onOpenSearch}
          aria-label="Search tools"
          title="Search tools (⌘K)"
          className={`flex w-full cursor-pointer items-center gap-2 rounded-[var(--app-radius-sm)] border border-app bg-app px-2.5 py-2.5 text-left font-sans text-[12px] text-app-muted transition-colors hover:text-app-secondary ${
            collapsed ? "justify-center px-0" : ""
          }`}
        >
          <Search className="h-3.5 w-3.5 shrink-0" />
          {!collapsed && (
            <>
              <span className="flex-1">Search</span>
              <kbd className="rounded border border-app px-1.5 py-0.5 text-[10px]">
                ⌘K
              </kbd>
            </>
          )}
        </button>
      </div>

      <nav className="console-scroll min-h-0 flex-1 overflow-auto p-2" aria-label="Tools">
        <NavLink
          href="/"
          active={pathname === "/"}
          collapsed={collapsed}
          icon={<Home className="h-3.5 w-3.5" />}
          label="Home"
        />

        {/* Favorites need names — only when expanded */}
        {!collapsed && favoriteTools.length > 0 && (
          <>
            <SectionLabel>Favorites</SectionLabel>
            {favoriteTools.map((tool) => {
              if (!tool) return null;
              return (
                <NavLink
                  key={`fav-${tool.id}`}
                  href={`/tools/${tool.id}`}
                  active={pathname === `/tools/${tool.id}`}
                  collapsed={false}
                  onClick={() => recordRecent(tool.id)}
                  icon={
                    <Star className="h-3.5 w-3.5 fill-[color:var(--app-accent)] text-app-accent" />
                  }
                  label={tool.name}
                />
              );
            })}
          </>
        )}

        {!collapsed && <SectionLabel>Sections</SectionLabel>}
        {collapsed && (
          <div
            className="my-2 mx-auto h-px w-6 bg-[color:var(--app-border)]"
            aria-hidden
          />
        )}

        {populatedCategories.map((cat) => {
          const catTools = getToolsByCategory(cat.id);
          const meta = CATEGORY_META[cat.id];
          const open = expandedCategories.includes(cat.id);
          const categoryActive = activeTool?.category === cat.id;

          if (collapsed) {
            return (
              <button
                key={cat.id}
                type="button"
                title={cat.label}
                aria-label={`${cat.label} (${catTools.length} tools) — expand sidebar`}
                onClick={() => openSectionFromCollapsed(cat.id)}
                className={`mb-1 flex w-full cursor-pointer items-center justify-center rounded-[var(--app-radius-sm)] p-2 transition-colors ${
                  categoryActive
                    ? "bg-[color:var(--app-accent-soft)]"
                    : "hover:bg-[color:var(--app-hover)]"
                }`}
              >
                <span
                  className="flex h-7 w-7 items-center justify-center rounded-md"
                  style={{ background: meta.tint, color: meta.tintFg }}
                >
                  <ToolkitIcon name={meta.icon} className="h-3.5 w-3.5" />
                </span>
              </button>
            );
          }

          return (
            <div key={cat.id} className="mb-1">
              <button
                type="button"
                onClick={() => toggleCategory(cat.id)}
                aria-expanded={open}
                className={`flex w-full cursor-pointer items-center gap-2 rounded-[var(--app-radius-sm)] px-2 py-2 text-left transition-colors ${
                  categoryActive
                    ? "bg-[color:var(--app-accent-soft)] text-app-primary"
                    : "text-app-secondary hover:bg-[color:var(--app-hover)]"
                }`}
              >
                <span
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md"
                  style={{ background: meta.tint, color: meta.tintFg }}
                >
                  <ToolkitIcon name={meta.icon} className="h-3.5 w-3.5" />
                </span>
                <span className="min-w-0 flex-1 truncate font-sans text-[13px] font-medium">
                  {cat.label}
                </span>
                <span className="rounded-md bg-[color:var(--app-hover)] px-1.5 py-0.5 font-sans text-[10px] tabular-nums text-app-muted">
                  {catTools.length}
                </span>
                <ChevronDown
                  className={`h-3.5 w-3.5 shrink-0 text-app-muted transition-transform duration-200 ${
                    open ? "rotate-0" : "-rotate-90"
                  }`}
                />
              </button>

              {open && (
                <div className="mt-0.5 ml-3 space-y-0.5 border-l border-app pl-2">
                  {catTools.map((tool) => {
                    const active = pathname === `/tools/${tool.id}`;
                    return (
                      <Link
                        key={tool.id}
                        href={`/tools/${tool.id}`}
                        onClick={() => recordRecent(tool.id)}
                        className={`flex cursor-pointer items-center gap-2 rounded-[var(--app-radius-sm)] px-2.5 py-2 font-sans text-[12px] transition-colors ${
                          active
                            ? "bg-[color:var(--app-active)] font-medium text-app-primary"
                            : "text-app-muted hover:bg-[color:var(--app-hover)] hover:text-app-secondary"
                        }`}
                      >
                        <ToolkitIcon
                          name={tool.icon}
                          className="h-3.5 w-3.5 shrink-0 opacity-80"
                        />
                        <span className="truncate">{tool.name}</span>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      <div className="shrink-0 border-t border-app p-2">
        <BuyMeCoffeeButton collapsed={collapsed} />
        {!collapsed && (
          <p className="mt-1 px-2.5 pb-1 font-sans text-[11px] text-app-muted">
            {tools.length} tools · local only
          </p>
        )}
      </div>
    </aside>
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="mt-4 mb-1.5 px-2.5 font-sans text-[10px] font-semibold tracking-[0.08em] text-app-muted uppercase">
      {children}
    </div>
  );
}

function NavLink({
  href,
  active,
  collapsed,
  icon,
  label,
  onClick,
}: {
  href: string;
  active: boolean;
  collapsed: boolean;
  icon: React.ReactNode;
  label: string;
  onClick?: () => void;
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      title={label}
      aria-label={label}
      className={`mb-0.5 flex cursor-pointer items-center gap-2 rounded-[var(--app-radius-sm)] px-2.5 py-2.5 font-sans text-[12px] transition-colors ${
        active
          ? "bg-[color:var(--app-active)] font-medium text-app-primary"
          : "text-app-secondary hover:bg-[color:var(--app-hover)]"
      } ${collapsed ? "justify-center px-0" : ""}`}
    >
      <span className="shrink-0">{icon}</span>
      {!collapsed && <span className="truncate">{label}</span>}
    </Link>
  );
}
