import { useTranslation } from "react-i18next";
import type { AccidentalItem, ChartResult } from "../../api/client";
import { PLANET_GLYPHS } from "../../utils/format";

/** 偶然尊贵项 key → 可读标签（组合式翻译）。 */
export function accLabel(t: (k: string) => string, item: AccidentalItem): string {
  const k = item.key;
  const mHouse = k.match(/^house_(\d+)$/);
  if (mHouse) return t(`house.${mHouse[1]}`);
  const mPartile = k.match(/^partile_(conj|opp|sq|trine|sextile)_(\w+)$/);
  if (mPartile) {
    const aspectKey: Record<string, string> = {
      conj: "aspect.conjunction", opp: "aspect.opposition", sq: "aspect.square",
      trine: "aspect.trine", sextile: "aspect.sextile",
    };
    const other = mPartile[2] === "north_node" ? t("planet.mean_node")
      : mPartile[2] === "south_node" ? t("planet.mean_south_node")
      : t(`planet.${mPartile[2]}`);
    return `${t("acc.partile")} ${t(aspectKey[mPartile[1]])} ${other}`;
  }
  return t(`acc.${k}`);
}

export function AccidentalsTable({ r }: { r: ChartResult }) {
  const { t, i18n } = useTranslation();
  return (
    <table className="data" data-tour-id="table-accidentals">
      <thead><tr><th></th><th>{t("acc.states")}</th><th>{t("dignity.score")}</th></tr></thead>
      <tbody>
        {r.accidentals.map((row) => (
          <tr key={row.planet}>
            <td style={{ whiteSpace: "nowrap" }}>
              <span className="glyph">{PLANET_GLYPHS[row.planet] ?? ""}</span>
              {t(`planet.${row.planet}`)}
            </td>
            <td>
              <div className="row" style={{ gap: 5 }}>
                {row.items.map((it, i) => (
                  <span key={i} className="badge" title={i18n.exists(`gloss.${it.key}`) ? t(`gloss.${it.key}`) : String(it.score)}
                    style={{ color: it.score > 0 ? "var(--ok)" : it.score < 0 ? "var(--danger)" : undefined }}>
                    {accLabel(t, it)} {it.score > 0 ? `+${it.score}` : it.score}
                  </span>
                ))}
              </div>
            </td>
            <td className={row.score > 0 ? "score-pos" : row.score < 0 ? "score-neg" : ""}>
              {row.score}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
