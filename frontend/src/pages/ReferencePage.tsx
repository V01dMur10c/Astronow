import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { PLANET_GLYPHS, SIGN_GLYPHS } from "../utils/format";

/** 全量参考数据（/api/refs），结构见 backend data/horary_refs.json。 */
interface RefEntry { pages: number[]; significations: string[]; body: string; notes: string[]; qualities?: string }
interface Guide { pages: number[]; points: string[] }
interface AllRefs {
  source: { title: string; author: string; edition: string; note: string };
  houses: Record<string, RefEntry>;
  planets: Record<string, RefEntry>;
  turning: { pages: number[]; rules: string[] };
  guides: Record<string, Guide>;
  timing: Guide;
  dignity_table: DignityRow[];
  aspects_ref: AspectRef[];
}
interface DignityRow {
  sign: string; domicile: string; exaltation: string | null;
  triplicity_day: string; triplicity_night: string;
  terms: { planet: string; upto: number }[]; faces: string[];
  detriment: string; fall: string;
}
interface AspectRef { key: string; angle: number; orb: number; nature: string }

type Tab = "houses" | "planets" | "dignities" | "aspects" | "guides" | "timing" | "turning";
const GUIDE_ORDER = ["lost", "marriage", "career", "lawsuit", "illness", "wealth",
  "pregnancy", "property", "education", "travel", "truth"];
const PLANET_ORDER = ["saturn", "jupiter", "mars", "sun", "venus", "mercury", "moon"];

function Source({ refs, pages }: { refs: AllRefs; pages: number[] }) {
  return (
    <div className="dim" style={{ fontSize: 11.5, marginTop: 6 }}>
      {refs.source.author},《{refs.source.title}》 · {refs.source.edition} · pp.{pages[0]}-{pages[1]}
    </div>
  );
}

function EntryDetail({ e, refs }: { e: RefEntry; refs: AllRefs }) {
  const { t } = useTranslation();
  return (
    <div className="ref-detail">
      {e.qualities && <div style={{ marginBottom: 6 }}><span className="badge gold">{e.qualities}</span></div>}
      <div className="row" style={{ gap: 5, marginBottom: 6 }}>
        {e.significations.map((x, i) => <span key={i} className="badge">{x}</span>)}
      </div>
      <div style={{ fontSize: 12.5 }}><b>{t("refs.body")}</b>：{e.body}</div>
      {e.notes.length > 0 && (
        <ul className="ref-notes">{e.notes.map((x, i) => <li key={i}>{x}</li>)}</ul>
      )}
      <Source refs={refs} pages={e.pages} />
    </div>
  );
}

/** 转宫计算器：纯机械规则 —— 起始宫视为 1 宫顺数。 */
function TurningCalc({ refs }: { refs: AllRefs }) {
  const { t } = useTranslation();
  const [base, setBase] = useState(5);
  const [offset, setOffset] = useState(10);
  const radical = useMemo(() => ((base - 1 + offset - 1) % 12) + 1, [base, offset]);
  return (
    <div className="col">
      <div className="row">
        <div className="field">
          <label>{t("refs.turn.base")}</label>
          <select value={base} onChange={(e) => setBase(+e.target.value)}>
            {Array.from({ length: 12 }, (_, i) => i + 1).map((n) => (
              <option key={n} value={n}>{t(`house.${n}`)}</option>
            ))}
          </select>
        </div>
        <div className="field">
          <label>{t("refs.turn.offset")}</label>
          <select value={offset} onChange={(e) => setOffset(+e.target.value)}>
            {Array.from({ length: 12 }, (_, i) => i + 1).map((n) => (
              <option key={n} value={n}>{t(`house.${n}`)}</option>
            ))}
          </select>
        </div>
        <div style={{ fontSize: 22, alignSelf: "flex-end", padding: "6px 4px" }}>→</div>
        <div className="field">
          <label>{t("refs.turn.result")}</label>
          <div className="badge gold" style={{ fontSize: 15, padding: "7px 16px" }}>
            {t(`house.${radical}`)}
          </div>
        </div>
      </div>
      <div className="dim" style={{ fontSize: 12.5 }}>
        {t(`house.${base}`)} {t("refs.turn.of")} {t(`house.${offset}`)} = {t(`house.${radical}`)}
      </div>
      <div className="panel" style={{ margin: 0 }}>
        <h3>{t("refs.turn.rules")}</h3>
        <ul className="ref-notes" style={{ fontSize: 13 }}>
          {refs.turning.rules.map((x, i) => <li key={i}>{x}</li>)}
        </ul>
        <Source refs={refs} pages={refs.turning.pages} />
      </div>
    </div>
  );
}

export function ReferencePage() {
  const { t } = useTranslation();
  const [refs, setRefs] = useState<AllRefs | null>(null);
  const [tab, setTab] = useState<Tab>("houses");
  const [open, setOpen] = useState<string | null>(null);
  const [q, setQ] = useState("");

  useEffect(() => {
    void fetch("/api/refs").then((r) => r.json()).then(setRefs).catch(() => setRefs(null));
  }, []);

  if (!refs) return <div className="panel dim">{t("common.loading")}</div>;

  const match = (e: RefEntry) =>
    !q.trim() || [...e.significations, ...e.notes, e.body, e.qualities ?? ""].some((x) => x.includes(q.trim()));

  const list = (keys: string[], get: (k: string) => RefEntry, label: (k: string) => string) =>
    keys.filter((k) => match(get(k))).map((k) => (
      <div key={k} className="panel" style={{ padding: 12, marginBottom: 8 }}>
        <div className="list-row" style={{ border: "none", cursor: "pointer", padding: 4 }}
          onClick={() => setOpen(open === k ? null : k)}>
          <span style={{ fontWeight: 600 }}>{label(k)}</span>
          <span className="dim">{open === k ? "▾" : "▸"}</span>
        </div>
        {open === k && <EntryDetail e={get(k)} refs={refs} />}
      </div>
    ));

  return (
    <div data-tour-id="page-reference">
      <div className="panel">
        <h3>{t("refs.title")}</h3>
        <div className="tabs">
          {(["houses", "planets", "dignities", "aspects", "guides", "timing", "turning"] as Tab[]).map((k) => (
            <button key={k} className={`tab ${tab === k ? "active" : ""}`}
              onClick={() => { setTab(k); setOpen(null); }} data-tour-id={`refs-tab-${k}`}>
              {t(`refs.tab.${k}`)}
            </button>
          ))}
        </div>
        {(tab === "houses" || tab === "planets" || tab === "guides") && (
          <input style={{ width: "100%", marginBottom: 10 }} placeholder={t("refs.search")}
            value={q} onChange={(e) => setQ(e.target.value)} />
        )}
        {tab === "houses" && list(
          Object.keys(refs.houses), (k) => refs.houses[k], (k) => t(`house.${k}`))}
        {tab === "planets" && list(
          PLANET_ORDER, (k) => refs.planets[k],
          (k) => `${PLANET_GLYPHS[k] ?? ""} ${t(`planet.${k}`)}`)}
        {tab === "guides" && GUIDE_ORDER.filter((k) => refs.guides[k]).filter((k) => {
          const g = refs.guides[k];
          return !q.trim() || g.points.some((x) => x.includes(q.trim()));
        }).map((k) => (
          <div key={k} className="panel" style={{ padding: 12, marginBottom: 8 }}>
            <div className="list-row" style={{ border: "none", cursor: "pointer", padding: 4 }}
              onClick={() => setOpen(open === k ? null : k)}>
              <span style={{ fontWeight: 600 }}>{t(`category.${k}`)}</span>
              <span className="dim">{open === k ? "▾" : "▸"}</span>
            </div>
            {open === k && (
              <div className="ref-detail">
                <ol className="guide-list">
                  {refs.guides[k].points.map((x, i) => <li key={i}>{x}</li>)}
                </ol>
                <Source refs={refs} pages={refs.guides[k].pages} />
              </div>
            )}
          </div>
        ))}
        {tab === "timing" && (
          <div className="ref-detail">
            <ol className="guide-list">
              {refs.timing.points.map((x, i) => <li key={i}>{x}</li>)}
            </ol>
            <Source refs={refs} pages={refs.timing.pages} />
          </div>
        )}
        {tab === "dignities" && (
          <div className="panel-body" style={{ overflowX: "auto", padding: 0 }}>
            <table className="data" style={{ minWidth: "max-content" }}>
              <thead><tr>
                <th>{t("refs.dt.sign")}</th><th>{t("dignity.domicile")}</th><th>{t("dignity.exaltation")}</th>
                <th>{t("refs.dt.tripDay")}</th><th>{t("refs.dt.tripNight")}</th>
                <th>{t("dignity.detriment")}</th><th>{t("dignity.fall")}</th>
                <th>{t("dignity.term")}</th><th>{t("dignity.face")}</th>
              </tr></thead>
              <tbody>
                {refs.dignity_table.map((row) => (
                  <tr key={row.sign}>
                    <td style={{ whiteSpace: "nowrap" }}>{SIGN_GLYPHS[row.sign]} {t(`sign.${row.sign}`)}</td>
                    <td>{PLANET_GLYPHS[row.domicile]}</td>
                    <td>{row.exaltation ? PLANET_GLYPHS[row.exaltation] : "—"}</td>
                    <td>{PLANET_GLYPHS[row.triplicity_day]}</td>
                    <td>{PLANET_GLYPHS[row.triplicity_night]}</td>
                    <td>{PLANET_GLYPHS[row.detriment]}</td>
                    <td>{row.fall ? PLANET_GLYPHS[row.fall] : "—"}</td>
                    <td style={{ whiteSpace: "nowrap" }}>{row.terms.map((tm) => `${PLANET_GLYPHS[tm.planet]}${tm.upto}`).join(" ")}</td>
                    <td style={{ whiteSpace: "nowrap" }}>{row.faces.map((f) => PLANET_GLYPHS[f]).join(" ")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="dim" style={{ fontSize: 11.5, padding: "8px 4px" }}>{t("refs.dt.note")}</div>
          </div>
        )}
        {tab === "aspects" && (
          <table className="data">
            <thead><tr><th>{t("refs.ar.aspect")}</th><th>{t("refs.ar.angle")}</th>
              <th>{t("refs.ar.orb")}</th><th>{t("refs.ar.nature")}</th></tr></thead>
            <tbody>
              {refs.aspects_ref.map((a) => (
                <tr key={a.key}>
                  <td>{t(`aspect.${a.key}`)}</td>
                  <td>{a.angle}°</td>
                  <td>{a.orb}°</td>
                  <td>{t(`refs.nature.${a.nature}`)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {tab === "turning" && <TurningCalc refs={refs} />}
        <div className="dim" style={{ fontSize: 11.5, marginTop: 8 }}>{refs.source.note}</div>
      </div>
    </div>
  );
}
