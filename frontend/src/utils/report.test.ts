import { describe, expect, it } from "vitest";
import type { ChartResult, Note, QuerentForm } from "../api/client";
import { buildReportHtml } from "./report";

const t = (k: string) => k;

const result: ChartResult = {
  svg: "<svg><circle r='1'/></svg>",
  positions: [{ key: "sun", abs_pos: 10, sign: "aries", sign_deg: 10, house: 9, retrograde: false, speed: 1 }],
  houses: [{ house: 1, abs_pos: 100, sign: "cancer", sign_deg: 10, ruler: "moon" }],
  aspects: [{ p1: "sun", p2: "moon", aspect: "trine", orbit: 2.5, applying: true }],
  dignities: [{ planet: "sun", sign: "aries", sign_deg: 10, domicile: false, exaltation: true,
    triplicity: true, term: false, face: false, detriment: false, fall: false, peregrine: false,
    score: 7, ruler_domicile: "mars", ruler_exaltation: "sun", ruler_triplicity: "sun",
    ruler_term: "mercury", ruler_face: "sun" }],
  receptions: [], almuten: "sun",
  accidentals: [], moon_voc: null, considerations: ["moon_void"],
  lunar_phase: { name: "Full Moon", emoji: "🌕" },
  meta: { is_day: true, house_system: "R", iso_utc: "2026-07-14T02:30:00+00:00",
    local_iso: "2026-07-14T10:30:00+08:00", tz_str: "Asia/Shanghai", lng: 116.4, lat: 39.9, name: "测试盘" },
};
const form: QuerentForm = { querent_name: "张三", category: "lost", question: "钥匙在哪", extra_info: "" };
const notes: Note[] = [{ target_type: "house", target_key: "2", text: "看二宫" }];

describe("buildReportHtml", () => {
  const html = buildReportHtml(result, form, notes, t, "测试盘");

  it("contains structural sections", () => {
    for (const frag of ["<title>测试盘</title>", "@page", "window.print()",
      "chart.positions", "chart.dignities", "chart.houses", "chart.aspects", "notes.title"]) {
      expect(html).toContain(frag);
    }
  });

  it("embeds svg and data", () => {
    expect(html).toContain("<svg>");
    expect(html).toContain("张三");
    expect(html).toContain("看二宫");
    expect(html).toContain("consider.moon_void");
  });

  it("escapes user text", () => {
    const evil = buildReportHtml(result, { ...form, question: "<script>alert(1)</script>" }, [], t, "x");
    expect(evil).not.toContain("<script>alert");
    expect(evil).toContain("&lt;script&gt;");
  });
});
