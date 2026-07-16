import { create } from "zustand";
import { api, type Settings } from "../api/client";
import i18n from "../i18n";

const DEFAULT_DISPLAY: Record<string, boolean> = {
  positions: true, houses: true, aspects: true,
  dignities: true, receptions: false, lunarPhase: true,
  accidentals: true, considerations: true,
};

interface SettingsState {
  settings: Settings | null;
  loaded: boolean;
  load: () => Promise<void>;
  update: (patch: Partial<Settings>) => Promise<void>;
  toggleDisplay: (key: string) => Promise<void>;
  saveLayout: (page: string, val: { order: string[]; collapsed: Record<string, boolean>; widths?: Record<string, number> }) => Promise<void>;
  resetLayout: () => Promise<void>;
}

export const useSettingsStore = create<SettingsState>((set, get) => ({
  settings: null,
  loaded: false,

  load: async () => {
    const s = await api.getSettings();
    s.display = { ...DEFAULT_DISPLAY, ...s.display };
    set({ settings: s, loaded: true });
    if (s.language !== i18n.language) void i18n.changeLanguage(s.language);
    document.documentElement.dataset.theme = s.theme;
  },

  update: async (patch) => {
    const cur = get().settings;
    if (!cur) return;
    const next = { ...cur, ...patch };
    set({ settings: next });                    // 乐观更新
    if (patch.language) void i18n.changeLanguage(patch.language);
    if (patch.theme) document.documentElement.dataset.theme = patch.theme;
    await api.putSettings(next);                // 持久化到 userdata/config.json
  },

  toggleDisplay: async (key) => {
    const cur = get().settings;
    if (!cur) return;
    await get().update({ display: { ...cur.display, [key]: !cur.display[key] } });
  },

  saveLayout: async (page, val) => {
    const cur = get().settings;
    if (!cur) return;
    await get().update({ layout: { ...(cur.layout ?? {}), [page]: val } });
  },

  resetLayout: async () => {
    if (!get().settings) return;
    await get().update({ layout: {} });
  },
}));
