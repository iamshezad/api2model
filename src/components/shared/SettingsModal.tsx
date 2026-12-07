"use client";

import { useEffect, useId, useRef } from "react";
import { Coffee, Monitor, Moon, Sun, Trash2, X } from "lucide-react";
import { useThemeStore, type Appearance } from "@/store/useThemeStore";
import { useToolkitStore } from "@/store/useToolkitStore";
import { useAppStore } from "@/store/useAppStore";

const COFFEE_URL = "https://buymeacoffee.com/iamshezad.dev";

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
}

export function SettingsModal({ open, onClose }: SettingsModalProps) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();

  const appearance = useThemeStore((s) => s.appearance);
  const setAppearance = useThemeStore((s) => s.setAppearance);
  const sidebarCollapsed = useToolkitStore((s) => s.sidebarCollapsed);
  const setSidebarCollapsed = useToolkitStore((s) => s.setSidebarCollapsed);
  const recent = useToolkitStore((s) => s.recent);
  const favorites = useToolkitStore((s) => s.favorites);
  const clearRecent = useToolkitStore((s) => s.clearRecent);
  const clearFavorites = useToolkitStore((s) => s.clearFavorites);
  const resetToolkitData = useToolkitStore((s) => s.resetToolkitData);
  const history = useAppStore((s) => s.history);
  const clearHistory = useAppStore((s) => s.clearHistory);
  const resetAppData = useAppStore((s) => s.resetAppData);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open) return null;

  const eraseAll = () => {
    const ok = window.confirm(
      "Erase all local data for this site? This clears favorites, recent tools, saved payloads, and preferences."
    );
    if (!ok) return;
    resetToolkitData();
    resetAppData();
    setAppearance("system");
  };

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-[100] flex items-center justify-center p-4"
      onClick={(e) => e.target === overlayRef.current && onClose()}
    >
      <div className="absolute inset-0 bg-black/45" aria-hidden />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative flex max-h-[min(88vh,720px)] w-full max-w-md flex-col overflow-hidden rounded-[var(--app-radius-lg)] border border-app bg-app-panel shadow-[var(--app-shadow-lg)]"
      >
        <div className="shrink-0 border-b border-app bg-[color:var(--app-elevated)] px-5 py-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2
                id={titleId}
                className="font-sans text-base font-semibold tracking-tight text-app-primary"
              >
                Settings
              </h2>
              <p className="mt-1 font-sans text-[12px] leading-relaxed text-app-muted">
                Stored in this browser only. Nothing is synced.
              </p>
            </div>
            <button
              ref={closeRef}
              type="button"
              onClick={onClose}
              aria-label="Close settings"
              className="cursor-pointer rounded-[var(--app-radius-sm)] p-2 text-app-muted transition-colors duration-200 hover:bg-[color:var(--app-hover)] hover:text-app-primary"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="console-scroll min-h-0 flex-1 overflow-auto px-5 py-4">
          <section>
            <h3 className="font-sans text-[13px] font-semibold text-app-primary">
              Theme
            </h3>
            <div
              className="mt-2.5 grid grid-cols-3 gap-2"
              role="radiogroup"
              aria-label="Theme"
            >
              <ThemeOption
                value="light"
                label="Light"
                icon={<Sun className="h-3.5 w-3.5" />}
                selected={appearance === "light"}
                onSelect={setAppearance}
                preview="bg-[#f7f5f0]"
              />
              <ThemeOption
                value="dark"
                label="Dark"
                icon={<Moon className="h-3.5 w-3.5" />}
                selected={appearance === "dark"}
                onSelect={setAppearance}
                preview="bg-[#161513]"
              />
              <ThemeOption
                value="system"
                label="System"
                icon={<Monitor className="h-3.5 w-3.5" />}
                selected={appearance === "system"}
                onSelect={setAppearance}
                preview="bg-[linear-gradient(135deg,#f7f5f0_50%,#161513_50%)]"
              />
            </div>
          </section>

          <SettingsRow
            title="Sidebar"
            description={sidebarCollapsed ? "Collapsed" : "Expanded"}
          >
            <Switch
              checked={!sidebarCollapsed}
              onChange={(on) => setSidebarCollapsed(!on)}
              label="Expand sidebar"
            />
          </SettingsRow>

          <SettingsRow
            title="Recently used"
            description={`${recent.length} tool${recent.length === 1 ? "" : "s"}`}
          >
            <ClearButton
              onClick={clearRecent}
              disabled={recent.length === 0}
              label="Clear"
            />
          </SettingsRow>

          <SettingsRow
            title="Favorites"
            description={`${favorites.length} starred`}
          >
            <ClearButton
              onClick={clearFavorites}
              disabled={favorites.length === 0}
              label="Clear"
            />
          </SettingsRow>

          <SettingsRow
            title="Saved payloads"
            description={`${history.length} saved`}
          >
            <ClearButton
              onClick={clearHistory}
              disabled={history.length === 0}
              label="Clear"
            />
          </SettingsRow>

          <SettingsRow
            title="Local data"
            description="Favorites, history, preferences"
          >
            <button
              type="button"
              onClick={eraseAll}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-[var(--app-radius-sm)] border border-[color:var(--app-danger)]/40 bg-[color:var(--app-danger-soft)] px-2.5 py-1.5 font-sans text-[11px] font-medium text-[color:var(--app-danger)] transition-colors hover:border-[color:var(--app-danger)]"
            >
              <Trash2 className="h-3 w-3" aria-hidden />
              Erase all
            </button>
          </SettingsRow>

          <section className="mt-5 border-t border-app pt-4">
            <h3 className="font-sans text-[13px] font-semibold text-app-primary">
              Support
            </h3>
            <a
              href={COFFEE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="accent-cta mt-2.5 inline-flex cursor-pointer items-center gap-2 rounded-[var(--app-radius)] px-3 py-2 font-sans text-[12px]"
            >
              <Coffee className="h-3.5 w-3.5" aria-hidden />
              Buy me a coffee
            </a>
          </section>
        </div>
      </div>
    </div>
  );
}

function SettingsRow({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mt-4 flex items-center justify-between gap-3 border-t border-app pt-4">
      <div className="min-w-0">
        <p className="font-sans text-[13px] font-semibold text-app-primary">
          {title}
        </p>
        <p className="mt-0.5 font-sans text-[11px] text-app-muted">
          {description}
        </p>
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  );
}

function ClearButton({
  onClick,
  disabled,
  label,
}: {
  onClick: () => void;
  disabled: boolean;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="btn-secondary inline-flex cursor-pointer items-center gap-1.5 rounded-[var(--app-radius-sm)] border px-2.5 py-1.5 font-sans text-[11px] disabled:cursor-not-allowed disabled:opacity-40"
    >
      <Trash2 className="h-3 w-3" aria-hidden />
      {label}
    </button>
  );
}

function ThemeOption({
  value,
  label,
  icon,
  selected,
  onSelect,
  preview,
}: {
  value: Appearance;
  label: string;
  icon: React.ReactNode;
  selected: boolean;
  onSelect: (value: Appearance) => void;
  preview: string;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={() => onSelect(value)}
      className={`cursor-pointer overflow-hidden rounded-[var(--app-radius)] border text-left transition-colors duration-200 ${
        selected
          ? "border-[color:var(--app-accent-solid)] shadow-[0_0_0_3px_var(--app-accent-soft)]"
          : "border-app hover:bg-[color:var(--app-hover)]"
      }`}
    >
      <div className={`h-9 w-full ${preview}`} aria-hidden />
      <div className="flex items-center gap-1.5 px-2 py-2">
        <span className="text-app-muted">{icon}</span>
        <span className="font-sans text-[11px] font-medium text-app-primary">
          {label}
        </span>
      </div>
    </button>
  );
}

function Switch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative h-6 w-10 cursor-pointer rounded-full transition-colors duration-200 ${
        checked
          ? "bg-[color:var(--app-accent-solid)]"
          : "bg-[color:var(--app-elevated)] ring-1 ring-[color:var(--app-border)]"
      }`}
    >
      <span
        className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform duration-200 ${
          checked ? "translate-x-4" : "translate-x-0"
        }`}
      />
    </button>
  );
}
