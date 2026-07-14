import { useTranslation } from "react-i18next";
import type { ChartResult } from "../api/client";
import { PLANET_GLYPHS } from "../utils/format";

/** 事前考虑事项警示 + 月亮空虚详情。无警示时不渲染。 */
export function ConsiderationsBanner({ r }: { r: ChartResult }) {
  const { t } = useTranslation();
  const voc = r.moon_voc;
  if (r.considerations.length === 0 && !(voc && voc.void)) return null;
  return (
    <div className="panel considerations" data-tour-id="panel-considerations">
      <h3>⚠ {t("consider.title")}</h3>
      <div className="row" style={{ gap: 6 }}>
        {r.considerations.map((k) => (
          <span key={k} className="badge warn">{t(`consider.${k}`)}</span>
        ))}
      </div>
      {voc && voc.void && (
        <div className="dim" style={{ marginTop: 8, fontSize: 12.5 }}>
          {t("voc.detail")} {voc.deg_left_in_sign.toFixed(1)}°
        </div>
      )}
      {voc && !voc.void && voc.next_aspects.length > 0 && r.considerations.length > 0 && (
        <div className="dim" style={{ marginTop: 8, fontSize: 12.5 }}>
          {t("voc.next")}: {PLANET_GLYPHS[voc.next_aspects[0].planet]}{" "}
          {t(`planet.${voc.next_aspects[0].planet}`)} · {t(`aspect.${voc.next_aspects[0].aspect}`)} ·{" "}
          {voc.next_aspects[0].in_degrees.toFixed(1)}°
        </div>
      )}
    </div>
  );
}
