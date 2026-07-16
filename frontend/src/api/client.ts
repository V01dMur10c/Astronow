/** 后端 API 封装。类型与 backend/astronow_backend/schemas.py 对应。 */

export interface ChartInput {
  name: string;
  year: number; month: number; day: number;
  hour: number; minute: number; second: number;
  lng: number; lat: number; tz_str: string;
  house_system: string;
  point_set: "classical" | "modern";
  svg_theme: string;
  svg_language: string;
}

export interface PointPosition {
  key: string; abs_pos: number; sign: string; sign_deg: number;
  house: number | null; retrograde: boolean | null; speed: number | null;
}
export interface HouseCusp { house: number; abs_pos: number; sign: string; sign_deg: number; ruler: string }
export interface AspectItem { p1: string; p2: string; aspect: string; orbit: number; applying: boolean | null }
export interface DignityRow {
  planet: string; sign: string; sign_deg: number;
  domicile: boolean; exaltation: boolean; triplicity: boolean; term: boolean; face: boolean;
  detriment: boolean; fall: boolean; peregrine: boolean; score: number;
  ruler_domicile: string; ruler_exaltation: string | null;
  ruler_triplicity: string; ruler_term: string; ruler_face: string;
}
export interface Reception { receiver: string; received: string; dignity: string; mutual: boolean }
export interface AccidentalItem { key: string; score: number }
export interface AccidentalRow { planet: string; items: AccidentalItem[]; score: number }
export interface NextMoonAspect { planet: string; aspect: string; in_degrees: number }
export interface MoonVoc { void: boolean; deg_left_in_sign: number; next_aspects: NextMoonAspect[] }
export interface ChartResult {
  svg: string;
  positions: PointPosition[]; houses: HouseCusp[]; aspects: AspectItem[];
  dignities: DignityRow[]; receptions: Reception[]; almuten: string | null;
  accidentals: AccidentalRow[]; moon_voc: MoonVoc | null; considerations: string[];
  lunar_phase: { name: string; emoji: string } | null;
  meta: { is_day: boolean; house_system: string; iso_utc: string; local_iso: string; tz_str: string; lng: number; lat: number; name: string };
}

export interface Note { target_type: "house" | "planet" | "aspect" | "chart"; target_key: string; text: string }
export interface QuerentForm { querent_name: string; category: string; question: string; extra_info: string }
export interface ChartArchive {
  schema_version?: number; id: string; title: string;
  created_at?: string; updated_at?: string;
  input: ChartInput; form: QuerentForm; notes: Note[];
  display_overrides: Record<string, boolean>;
}
export interface ArchiveSummary {
  id: string; title: string; created_at: string; updated_at: string;
  querent_name: string; category: string;
}
export interface Settings {
  language: string; theme: "dark" | "light"; house_system: string;
  point_set: "classical" | "modern";
  map_provider: string; map_keys: Record<string, string>;
  display: Record<string, boolean>;
  layout?: Record<string, { order?: string[]; collapsed?: Record<string, boolean>; widths?: Record<string, number> }>;
  recent_archives: string[];
}
export interface SavedLocation { id: string; name: string; lng: number; lat: number; tz_str: string }
export interface City { name: string; name_zh: string; country: string; lng: number; lat: number; tz_str: string }
export interface HouseRef { pages: number[]; significations: string[]; body: string; notes: string[] }
export interface HouseRefs {
  source: { title: string; author: string; edition: string; note: string };
  houses: Record<string, HouseRef>;
}

async function req<T>(url: string, init?: RequestInit): Promise<T> {
  const r = await fetch(url, {
    headers: { "Content-Type": "application/json" },
    ...init,
  });
  if (!r.ok) {
    const body = await r.text().catch(() => "");
    throw new Error(`${r.status}: ${body}`);
  }
  return r.json() as Promise<T>;
}

export const api = {
  computeChart: (input: ChartInput) =>
    req<ChartResult>("/api/charts/compute", { method: "POST", body: JSON.stringify(input) }),

  searchCities: (q: string) =>
    req<City[]>(`/api/locations/search?q=${encodeURIComponent(q)}`),
  tzAt: (lat: number, lng: number) =>
    req<{ tz_str: string }>(`/api/locations/tz?lat=${lat}&lng=${lng}`),
  savedLocations: () => req<SavedLocation[]>("/api/locations/saved"),
  addLocation: (loc: Omit<SavedLocation, "id">) =>
    req<SavedLocation>("/api/locations/saved", { method: "POST", body: JSON.stringify({ ...loc, id: "" }) }),
  deleteLocation: (id: string) =>
    req<{ ok: boolean }>(`/api/locations/saved/${id}`, { method: "DELETE" }),

  parseDatetime: (text: string) =>
    req<{ ok: boolean; year: number; month: number; day: number; hour: number; minute: number; second: number; error: string }>(
      "/api/parse/datetime", { method: "POST", body: JSON.stringify({ text }) }),
  parseCoords: (text: string) =>
    req<{ ok: boolean; lat: number; lng: number; tz_str: string; error: string }>(
      "/api/parse/coords", { method: "POST", body: JSON.stringify({ text }) }),

  listArchives: () => req<ArchiveSummary[]>("/api/archives"),
  saveArchive: (a: ChartArchive) =>
    req<ChartArchive>("/api/archives", { method: "POST", body: JSON.stringify(a) }),
  getArchive: (id: string) => req<ChartArchive>(`/api/archives/${id}`),
  deleteArchive: (id: string) =>
    req<{ ok: boolean }>(`/api/archives/${id}`, { method: "DELETE" }),

  getHouseRefs: () => req<HouseRefs>("/api/refs/houses"),
  openReport: (html: string, title: string) =>
    req<{ ok: boolean; path: string }>("/api/report/open", {
      method: "POST", body: JSON.stringify({ html, title }) }),

  getSettings: () => req<Settings>("/api/settings"),
  putSettings: (s: Settings) =>
    req<Settings>("/api/settings", { method: "PUT", body: JSON.stringify(s) }),
};
