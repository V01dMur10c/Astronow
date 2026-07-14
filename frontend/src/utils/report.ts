/** 生成独立的 A4 打印报告 HTML（浏览器中 Ctrl+P 即另存为 PDF）。 */
import type { ChartResult, Note, QuerentForm } from "../api/client";
import { ASPECT_GLYPHS, PLANET_GLYPHS, SIGN_GLYPHS, formatIsoShort, formatSignDeg } from "./format";

type T = (key: string) => string;

export interface ReportOptions {
  wheel: boolean; positions: boolean; dignities: boolean;
  houses: boolean; aspects: boolean; form: boolean; notes: boolean;
  considerations: boolean;
}
export const DEFAULT_REPORT_OPTIONS: ReportOptions = {
  wheel: true, positions: true, dignities: true, houses: true,
  aspects: true, form: true, notes: true, considerations: true,
};

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const CSS = `
  @page { size: A4; margin: 14mm 12mm; }
  * { box-sizing: border-box; }
  body { font-family: "Segoe UI", "Microsoft YaHei", sans-serif; font-size: 11.5px;
         color: #26241f; margin: 0 auto; max-width: 186mm; }
  h1 { font-size: 19px; margin: 0 0 2px; }
  h2 { font-size: 13px; margin: 14px 0 6px; border-bottom: 1px solid #c9b98a;
       padding-bottom: 3px; letter-spacing: 1px; }
  .meta { color: #6f6c62; margin-bottom: 8px; }
  table { width: 100%; border-collapse: collapse; margin-bottom: 4px; }
  th, td { padding: 3.5px 6px; text-align: left; border-bottom: 1px solid #e4ddca; }
  th { color: #6f6c62; font-weight: 600; font-size: 10.5px; }
  .wheel { text-align: center; margin: 8px 0; }
  .wheel svg { max-width: 150mm; height: auto; }
  .badge { display: inline-block; padding: 1px 7px; border: 1px solid #d8d0ba;
           border-radius: 8px; margin: 1px 2px; font-size: 10.5px; }
  .warn { color: #b34a4a; border-color: #b34a4a; }
  .dim { color: #6f6c62; }
  ul, ol { margin: 4px 0; padding-left: 18px; }
  li { margin-bottom: 2px; }
  .noprint { position: fixed; top: 10px; right: 10px; }
  .noprint button { font-size: 14px; padding: 8px 18px; cursor: pointer; }
  @media print { .noprint { display: none; } }
  .page-break { page-break-before: always; }
`;

export function buildReportHtml(
  r: ChartResult, form: QuerentForm, notes: Note[], t: T, chartName: string,
  opts: ReportOptions = DEFAULT_REPORT_OPTIONS,
): string {
  const P = (k: string) => `${PLANET_GLYPHS[k] ?? ""} ${t(`planet.${k}`)}`;
  const S = (k: string) => `${SIGN_GLYPHS[k] ?? ""} ${t(`sign.${k}`)}`;

  const title = esc(chartName || form.querent_name || t("app.title"));

  const metaLine = [
    `${formatIsoShort(r.meta.local_iso)}（${esc(r.meta.tz_str)}）`,
    `${r.meta.lat.toFixed(4)}, ${r.meta.lng.toFixed(4)}`,
    t(`houseSystem.${r.meta.house_system}`),
    r.meta.is_day ? t("chart.dayChart") : t("chart.nightChart"),
    r.lunar_phase ? `${r.lunar_phase.emoji} ${esc(r.lunar_phase.name)}` : "",
  ].filter(Boolean).join(" · ");

  const formRows = [
    [t("form.querentName"), form.querent_name],
    [t("form.category"), form.category ? t(`category.${form.category}`) : ""],
    [t("form.question"), form.question],
    [t("form.extraInfo"), form.extra_info],
  ].filter(([, v]) => v)
    .map(([k, v]) => `<tr><th style="width:90px">${esc(k)}</th><td>${esc(v)}</td></tr>`).join("");

  const positions = r.positions.map((p) => `<tr>
    <td>${P(p.key)}${p.retrograde ? " ℞" : ""}</td>
    <td>${S(p.sign)} ${formatSignDeg(p.sign_deg)}</td>
    <td>${p.house ?? "—"}</td></tr>`).join("");

  const houses = r.houses.map((h) => `<tr>
    <td>${t(`house.${h.house}`)}</td>
    <td>${S(h.sign)} ${formatSignDeg(h.sign_deg)}</td>
    <td>${P(h.ruler)}</td></tr>`).join("");

  const digCols = ["domicile", "exaltation", "triplicity", "term", "face", "detriment", "fall"];
  const dignities = r.dignities.map((d) => `<tr>
    <td>${P(d.planet)}${d.peregrine ? ` <span class="dim">(${t("dignity.peregrine")})</span>` : ""}</td>
    ${digCols.map((k) => `<td>${(d as unknown as Record<string, boolean>)[k] ? "●" : ""}</td>`).join("")}
    <td>${d.score}</td></tr>`).join("");

  const aspects = r.aspects.map((a) => `<tr>
    <td>${P(a.p1)}</td>
    <td>${ASPECT_GLYPHS[a.aspect] ?? ""} ${t(`aspect.${a.aspect}`)}</td>
    <td>${P(a.p2)}</td>
    <td>${a.orbit.toFixed(2)}°</td>
    <td>${a.applying === true ? t("chart.applying") : a.applying === false ? t("chart.separating") : ""}</td>
  </tr>`).join("");

  const considerations = r.considerations.length || (r.moon_voc && r.moon_voc.void)
    ? `<h2>⚠ ${t("consider.title")}</h2><div>
        ${r.considerations.map((k) => `<span class="badge warn">${t(`consider.${k}`)}</span>`).join("")}
      </div>` : "";

  const noteLabel = (n: Note) =>
    n.target_type === "house" ? t(`house.${n.target_key}`)
      : n.target_type === "planet" ? t(`planet.${n.target_key}`)
      : n.target_type === "aspect" ? n.target_key : t("notes.target.chart");
  const notesHtml = notes.length
    ? `<h2>${t("notes.title")}</h2><ul>
        ${notes.map((n) => `<li><b>${esc(noteLabel(n))}</b>：${esc(n.text)}</li>`).join("")}
      </ul>` : "";

  return `<!doctype html><html><head><meta charset="utf-8">
<title>${title}</title><style>${CSS}</style></head><body>
<div class="noprint"><button onclick="window.print()">🖨 ${esc(t("report.print"))}</button></div>
<h1>${title}</h1>
<div class="meta">${metaLine}</div>
${opts.form && formRows ? `<h2>${t("form.title")}</h2><table>${formRows}</table>` : ""}
${opts.considerations ? considerations : ""}
${opts.wheel ? `<div class="wheel">${r.svg}</div><div class="page-break"></div>` : ""}
${opts.positions ? `<h2>${t("chart.positions")}</h2>
<table><thead><tr><th></th><th>${t("chart.degree")}</th><th>${t("house.label")}</th></tr></thead>
<tbody>${positions}</tbody></table>` : ""}
${opts.dignities ? `<h2>${t("chart.dignities")}</h2>
<table><thead><tr><th></th>${digCols.map((k) => `<th>${t(`dignity.${k}`)}</th>`).join("")}
<th>${t("dignity.score")}</th></tr></thead><tbody>${dignities}</tbody></table>
${r.almuten ? `<div class="badge">${t("dignity.almuten")}: ${P(r.almuten)}</div>` : ""}` : ""}
${opts.houses ? `<h2>${t("chart.houses")}</h2>
<table><thead><tr><th>${t("house.label")}</th><th>${t("house.cusp")}</th><th>${t("house.ruler")}</th></tr></thead>
<tbody>${houses}</tbody></table>` : ""}
${opts.aspects ? `<h2>${t("chart.aspects")}</h2>
<table><tbody>${aspects}</tbody></table>` : ""}
${opts.notes ? notesHtml : ""}
<div class="dim" style="margin-top:14px">AstroNow · ${new Date().toISOString().slice(0, 10)}</div>
</body></html>`;
}
