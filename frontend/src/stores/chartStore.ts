import { create } from "zustand";
import { api, type ChartArchive, type ChartInput, type ChartResult, type Note, type QuerentForm } from "../api/client";

export const emptyForm: QuerentForm = { querent_name: "", category: "", question: "", extra_info: "" };

function nowInput(): ChartInput {
  const d = new Date();
  return {
    name: "",
    year: d.getFullYear(), month: d.getMonth() + 1, day: d.getDate(),
    hour: d.getHours(), minute: d.getMinutes(), second: d.getSeconds(),
    lng: 116.4074, lat: 39.9042, tz_str: "Asia/Shanghai",
    house_system: "R", point_set: "classical",
    svg_theme: "light", svg_language: "CN",
  };
}

interface ChartState {
  input: ChartInput;
  result: ChartResult | null;
  form: QuerentForm;
  notes: Note[];
  archiveId: string;         // 当前盘对应存档（空=未保存）
  loading: boolean;
  error: string;

  setInput: (patch: Partial<ChartInput>) => void;
  useNow: () => void;
  compute: () => Promise<void>;
  setForm: (patch: Partial<QuerentForm>) => void;
  addNote: (n: Note) => void;
  removeNote: (idx: number) => void;
  saveArchive: () => Promise<string>;
  saveAsNew: () => Promise<string>;
  loadArchive: (id: string) => Promise<void>;
  reset: () => void;
}

export const useChartStore = create<ChartState>((set, get) => ({
  input: nowInput(),
  result: null,
  form: { ...emptyForm },
  notes: [],
  archiveId: "",
  loading: false,
  error: "",

  setInput: (patch) => set((s) => ({ input: { ...s.input, ...patch } })),

  useNow: () => {
    const cur = get().input;
    const n = nowInput();
    set({ input: { ...n, name: cur.name, lng: cur.lng, lat: cur.lat, tz_str: cur.tz_str,
                   house_system: cur.house_system, point_set: cur.point_set,
                   svg_theme: cur.svg_theme, svg_language: cur.svg_language } });
  },

  compute: async () => {
    set({ loading: true, error: "" });
    try {
      const result = await api.computeChart(get().input);
      set({ result, loading: false });
    } catch (e) {
      set({ error: String(e), loading: false });
    }
  },

  setForm: (patch) => set((s) => ({ form: { ...s.form, ...patch } })),
  addNote: (n) => set((s) => ({ notes: [...s.notes, n] })),
  removeNote: (idx) => set((s) => ({ notes: s.notes.filter((_, i) => i !== idx) })),

  saveArchive: async () => {
    const { input, form, notes, archiveId } = get();
    const saved = await api.saveArchive({
      id: archiveId, title: "", input, form, notes, display_overrides: {},
    } as ChartArchive);
    set({ archiveId: saved.id });
    return saved.id;
  },

  saveAsNew: async () => {
    set({ archiveId: "" });
    return get().saveArchive();
  },

  loadArchive: async (id) => {
    const a = await api.getArchive(id);
    set({ input: a.input, form: a.form, notes: a.notes, archiveId: a.id, result: null });
    await get().compute();
  },

  reset: () => set({ input: nowInput(), result: null, form: { ...emptyForm }, notes: [], archiveId: "", error: "" }),
}));
