"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { ToolCategoryId } from "@/tools/types";

const MAX_RECENT = 20;

interface ToolkitState {
  favorites: string[];
  recent: string[];
  sidebarCollapsed: boolean;
  lastModes: Record<string, string>;
  /** Category ids currently expanded in the sidebar */
  expandedCategories: ToolCategoryId[];
  toggleFavorite: (toolId: string) => void;
  isFavorite: (toolId: string) => boolean;
  recordRecent: (toolId: string) => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  toggleSidebar: () => void;
  setLastMode: (toolId: string, mode: string) => void;
  toggleCategory: (id: ToolCategoryId) => void;
  ensureCategoryOpen: (id: ToolCategoryId) => void;
  clearRecent: () => void;
  clearFavorites: () => void;
  resetToolkitData: () => void;
}

export const useToolkitStore = create<ToolkitState>()(
  persist(
    (set, get) => ({
      favorites: [],
      recent: [],
      sidebarCollapsed: false,
      lastModes: {},
      // Accordion: one category open — clearer than a wall of tools
      expandedCategories: ["api"],

      toggleFavorite: (toolId) => {
        const { favorites } = get();
        set({
          favorites: favorites.includes(toolId)
            ? favorites.filter((id) => id !== toolId)
            : [...favorites, toolId],
        });
      },

      isFavorite: (toolId) => get().favorites.includes(toolId),

      recordRecent: (toolId) => {
        const next = [
          toolId,
          ...get().recent.filter((id) => id !== toolId),
        ].slice(0, MAX_RECENT);
        set({ recent: next });
      },

      setSidebarCollapsed: (collapsed) => set({ sidebarCollapsed: collapsed }),
      toggleSidebar: () =>
        set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),

      setLastMode: (toolId, mode) =>
        set((s) => ({
          lastModes: { ...s.lastModes, [toolId]: mode },
        })),

      toggleCategory: (id) => {
        const cur = get().expandedCategories;
        // Accordion: open this one alone, or collapse if already open
        set({
          expandedCategories: cur.includes(id) ? [] : [id],
        });
      },

      ensureCategoryOpen: (id) => {
        set({ expandedCategories: [id] });
      },

      clearRecent: () => set({ recent: [] }),
      clearFavorites: () => set({ favorites: [] }),
      resetToolkitData: () =>
        set({
          favorites: [],
          recent: [],
          lastModes: {},
          expandedCategories: ["api"],
          sidebarCollapsed: false,
        }),
    }),
    {
      name: "api2model-toolkit",
      partialize: (s) => ({
        favorites: s.favorites,
        recent: s.recent,
        sidebarCollapsed: s.sidebarCollapsed,
        lastModes: s.lastModes,
        expandedCategories: s.expandedCategories,
      }),
    }
  )
);
