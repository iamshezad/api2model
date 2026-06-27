"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  jsonToBlueprint,
  blueprintToJson,
  renameKeyInBlueprint,
  type ParsedBlueprint,
} from "@/lib/blueprint";
import { parseJsonWithDetails } from "@/lib/jsonParse";

export interface AppUser {
  email: string;
  id: string;
}

export interface HistoryEntry {
  id: string;
  label: string;
  savedAt: number;
  rawJson: string;
  labelIsCustom?: boolean;
}

interface AppState {
  rawJson: string;
  parsedBlueprint: ParsedBlueprint | null;
  parseError: string | null;
  user: AppUser | null;
  isPremium: boolean;
  history: HistoryEntry[];
  mcpServerEnabled: boolean;
  authModalOpen: boolean;
  historyPanelOpen: boolean;
  setRawJson: (json: string) => void;
  parseAndBuild: (json?: string) => void;
  renameKey: (path: string[], newKey: string) => void;
  purge: () => void;
  triggerMockLogin: () => void;
  logout: () => void;
  openAuthModal: () => void;
  closeAuthModal: () => void;
  setMcpServerEnabled: (enabled: boolean) => void;
  toggleHistoryPanel: () => void;
  loadHistoryEntry: (id: string) => void;
  saveCurrentToHistory: (customLabel?: string) => void;
  renameHistoryEntry: (id: string, label: string) => void;
  deleteHistoryEntry: (id: string) => void;
}

export function inferHistoryLabel(rawJson: string): string {
  try {
    const data = JSON.parse(rawJson);
    if (Array.isArray(data)) return `Array payload (${data.length} items)`;
    if (data && typeof data === "object") {
      const keys = Object.keys(data);
      if (keys.length === 1) return keys[0];
      return `Object (${keys.length} keys)`;
    }
  } catch {
    /* fall through */
  }
  return "Untitled payload";
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      rawJson: "",
      parsedBlueprint: null,
      parseError: null,
      user: null,
      isPremium: false,
      history: [],
      mcpServerEnabled: false,
      authModalOpen: false,
      historyPanelOpen: false,

      setRawJson: (json) => set({ rawJson: json, parseError: null }),

      parseAndBuild: (json) => {
        const raw = json ?? get().rawJson;
        const outcome = parseJsonWithDetails(raw);

        if (!outcome.success) {
          set({ parseError: outcome.message, parsedBlueprint: null });
          return;
        }

        const root = jsonToBlueprint(outcome.data);
        const formatted = JSON.stringify(outcome.data, null, 2);

        set({
          rawJson: formatted,
          parsedBlueprint: { root },
          parseError: null,
        });

        const { user } = get();
        if (user) {
          get().saveCurrentToHistory();
        }
      },

      renameKey: (path, newKey) => {
        const { parsedBlueprint } = get();
        if (!parsedBlueprint || !newKey.trim()) return;

        const updatedRoot = renameKeyInBlueprint(
          parsedBlueprint.root,
          path,
          newKey.trim()
        );
        const data = blueprintToJson(updatedRoot);

        set({
          parsedBlueprint: { root: updatedRoot },
          rawJson: JSON.stringify(data, null, 2),
          parseError: null,
        });
      },

      purge: () =>
        set({
          rawJson: "",
          parsedBlueprint: null,
          parseError: null,
        }),

      triggerMockLogin: () =>
        set({
          user: { id: "mock-user-001", email: "dev@api2model.dev" },
          isPremium: true,
          authModalOpen: false,
          historyPanelOpen: true,
        }),

      logout: () =>
        set({
          user: null,
          isPremium: false,
          mcpServerEnabled: false,
          authModalOpen: false,
          historyPanelOpen: false,
        }),

      openAuthModal: () => set({ authModalOpen: true }),
      closeAuthModal: () => set({ authModalOpen: false }),

      setMcpServerEnabled: (enabled) => set({ mcpServerEnabled: enabled }),

      toggleHistoryPanel: () =>
        set((s) => ({ historyPanelOpen: !s.historyPanelOpen })),

      loadHistoryEntry: (id) => {
        const entry = get().history.find((h) => h.id === id);
        if (!entry) return;
        get().parseAndBuild(entry.rawJson);
      },

      saveCurrentToHistory: (customLabel) => {
        const { rawJson, user, history } = get();
        if (!user || !rawJson.trim()) return;

        const trimmedCustom = customLabel?.trim();
        const label = trimmedCustom || inferHistoryLabel(rawJson);
        const labelIsCustom = !!trimmedCustom;
        const existing = history.find((h) => h.rawJson === rawJson);
        if (existing) {
          set({
            history: history.map((h) =>
              h.id === existing.id
                ? {
                    ...h,
                    savedAt: Date.now(),
                    ...(labelIsCustom
                      ? { label, labelIsCustom: true }
                      : h.labelIsCustom
                        ? {}
                        : { label }),
                  }
                : h
            ),
          });
          return;
        }

        const entry: HistoryEntry = {
          id: crypto.randomUUID(),
          label,
          labelIsCustom,
          savedAt: Date.now(),
          rawJson,
        };
        set({ history: [entry, ...history].slice(0, 50) });
      },

      renameHistoryEntry: (id, label) => {
        const trimmed = label.trim();
        if (!trimmed) return;
        set((s) => ({
          history: s.history.map((h) =>
            h.id === id ? { ...h, label: trimmed, labelIsCustom: true } : h
          ),
        }));
      },

      deleteHistoryEntry: (id) => {
        set((s) => ({
          history: s.history.filter((h) => h.id !== id),
        }));
      },
    }),
    {
      name: "api2model-storage",
      partialize: (state) => ({
        rawJson: state.rawJson,
        parsedBlueprint: state.parsedBlueprint,
        user: state.user,
        isPremium: state.isPremium,
        history: state.history,
        mcpServerEnabled: state.mcpServerEnabled,
        historyPanelOpen: state.historyPanelOpen,
      }),
    }
  )
);
