import { Fragment, useState } from "react";
import { useTranslation } from "react-i18next";
import type { ChartResult, HouseRefs } from "../../api/client";
import { ASPECT_GLYPHS, PLANET_GLYPHS, SIGN_GLYPHS, formatSignDeg } from "../../utils/format";

const P = (k: string) => PLANET_GLYPHS[k] ?? "";
const S = (k: string) => SIGN_GLYPHS[k] ?? "";

export function PositionsTable({ r }: { r: ChartResult }) {
  const { t } = useTranslation();
  return (
    <table className="data" data-tour-id="table-positions">
      <thead><tr>
        <th></th><th>{t("chart.degree")}</th><th>{t("house.label")}</th><th>{t("chart.speed")}</th>
      </tr></thead>
      <tbody>
        {r.positions.map((p) => (
          <tr key={p.key}>
            <td><span className="glyph">{P(p.key)}</span>{t(`planet.${p.key}`)}
              {p.retrograde && <span className="retro"> ℞</span>}</td>
            <td><span className="glyph">{S(p.sign)}</span>{formatSignDeg(p.sign_deg)} {t(`sign.${p.sign}`)}</td>
            <td>{p.house ?? "—"}</td>
            <td className="dim">{p.speed != null ? p.speed.toFixed(3) : "—"}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function HousesTable({ r, refs }: { r: ChartResult; refs?: HouseRefs | null }) {
  const { t } = useTranslation();
  const [open, setOpen] = useState<number | null>(null);
  return (
    <div>
      {refs && <div className="dim" style={{ fontSize: 12, marginBottom: 6 }}>{t("refs.hint")}</div>}
      <table className="data" data-tour-id="table-houses">
        <thead><tr><th>{t("house.label")}</th><th>{t("house.cusp")}</th><th>{t("house.ruler")}</th><th></th></tr></thead>
        <tbody>
          {r.houses.map((h) => {
            const ref = refs?.houses[String(h.house)];
            const expanded = open === h.house;
            return (
              <Fragment key={h.house}>
                <tr onClick={() => ref && setOpen(expanded ? null : h.house)}
                  style={ref ? { cursor: "pointer" } : undefined}>
                  <td>{t(`house.${h.house}`)}</td>
                  <td><span className="glyph">{S(h.sign)}</span>{formatSignDeg(h.sign_deg)} {t(`sign.${h.sign}`)}</td>
                  <td><span className="glyph">{P(h.ruler)}</span>{t(`planet.${h.ruler}`)}</td>
                  <td className="dim">{ref ? (expanded ? "▾" : "▸") : ""}</td>
                </tr>
                {expanded && ref && (
                  <tr className="ref-row">
                    <td colSpan={4}>
                      <div className="ref-detail">
                        <div className="row" style={{ gap: 5, marginBottom: 6 }}>
                          {ref.significations.map((x, i) => <span key={i} className="badge">{x}</span>)}
                        </div>
                        <div style={{ fontSize: 12.5 }}><b>{t("refs.body")}</b>：{ref.body}</div>
                        {ref.notes.length > 0 && (
                          <ul className="ref-notes">
                            {ref.notes.map((x, i) => <li key={i}>{x}</li>)}
                          </ul>
                        )}
                        {refs && (
                          <div className="dim" style={{ fontSize: 11.5, marginTop: 6 }}>
                            {refs.source.author},《{refs.source.title}》 · {refs.source.edition} · pp.{ref.pages[0]}-{ref.pages[1]}
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                )}
              </Fragment>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export function AspectsTable({ r }: { r: ChartResult }) {
  const { t } = useTranslation();
  if (r.aspects.length === 0) return <div className="dim">{t("common.empty")}</div>;
  return (
    <table className="data" data-tour-id="table-aspects">
      <tbody>
        {r.aspects.map((a, i) => (
          <tr key={i}>
            <td><span className="glyph">{P(a.p1)}</span>{t(`planet.${a.p1}`)}</td>
            <td><span className="glyph">{ASPECT_GLYPHS[a.aspect] ?? ""}</span>{t(`aspect.${a.aspect}`)}</td>
            <td><span className="glyph">{P(a.p2)}</span>{t(`planet.${a.p2}`)}</td>
            <td className="dim">{a.orbit.toFixed(2)}°</td>
            <td>{a.applying === true ? <span className="badge gold" title={t("gloss.applying")}>{t("chart.applying")}</span>
              : a.applying === false ? <span className="badge" title={t("gloss.separating")}>{t("chart.separating")}</span> : null}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function DignitiesTable({ r }: { r: ChartResult }) {
  const { t } = useTranslation();
  const cols: Array<[string, string]> = [
    ["domicile", "dignity.domicile"], ["exaltation", "dignity.exaltation"],
    ["triplicity", "dignity.triplicity"], ["term", "dignity.term"], ["face", "dignity.face"],
    ["detriment", "dignity.detriment"], ["fall", "dignity.fall"],
  ];
  return (
    <div data-tour-id="table-dignities">
      <table className="data">
        <thead><tr>
          <th></th>{cols.map(([k, key]) => <th key={k} title={t(`gloss.${k}`)}>{t(key)}</th>)}<th>{t("dignity.score")}</th>
        </tr></thead>
        <tbody>
          {r.dignities.map((d) => (
            <tr key={d.planet}>
              <td><span className="glyph">{P(d.planet)}</span>{t(`planet.${d.planet}`)}
                {d.peregrine && <span className="dim"> ({t("dignity.peregrine")})</span>}</td>
              {cols.map(([k]) => (
                <td key={k}>{(d as unknown as Record<string, boolean>)[k] ? "●" : ""}</td>
              ))}
              <td className={d.score > 0 ? "score-pos" : d.score < 0 ? "score-neg" : ""}>{d.score}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {r.almuten && (
        <div style={{ marginTop: 8 }}>
          <span className="badge gold">{t("dignity.almuten")}: {P(r.almuten)} {t(`planet.${r.almuten}`)}</span>
        </div>
      )}
    </div>
  );
}

export function ReceptionsTable({ r }: { r: ChartResult }) {
  const { t } = useTranslation();
  if (r.receptions.length === 0) return <div className="dim">{t("common.empty")}</div>;
  return (
    <table className="data" data-tour-id="table-receptions">
      <tbody>
        {r.receptions.map((x, i) => (
          <tr key={i}>
            <td><span className="glyph">{P(x.receiver)}</span>{t(`planet.${x.receiver}`)}</td>
            <td title={t(`gloss.${x.dignity}`)}>{t("dignity.reception")} ({t(`dignity.${x.dignity}`)})</td>
            <td><span className="glyph">{P(x.received)}</span>{t(`planet.${x.received}`)}</td>
            <td>{x.mutual && <span className="badge gold">{t("dignity.mutual_reception")}</span>}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
