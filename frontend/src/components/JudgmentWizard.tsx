import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import type { ChartResult } from "../api/client";
import { useChartStore } from "../stores/chartStore";
import { PLANET_GLYPHS, SIGN_GLYPHS, formatSignDeg } from "../utils/format";

interface WfStep { key: string; points: string[] }
const CATEGORY_HOUSE: Record<string, number> = {
  wealth: 2, marriage: 7, career: 10, lawsuit: 7, lost: 2, illness: 6,
  pregnancy: 5, property: 4, travel: 9, education: 9, truth: 3,
};

let wfCache: Promise<WfStep[] | null> | null = null;
const loadWf = () => (wfCache ??= fetch("/api/refs").then((r) => r.json())
  .then((d) => d.workflow ?? null).catch(() => null));

const P = (k: string) => PLANET_GLYPHS[k] ?? "";

/** 解卦向导：古典卜卦判断流程逐步引导，每一步联动当前盘的实际数据。 */
export function JudgmentWizard({ r }: { r: ChartResult }) {
  const { t } = useTranslation();
  const form = useChartStore((s) => s.form);
  const [steps, setSteps] = useState<WfStep[] | null>(null);
  const [open, setOpen] = useState(0);
  const [qHouse, setQHouse] = useState<number>(CATEGORY_HOUSE[form.category] ?? 7);

  useEffect(() => { void loadWf().then(setSteps); }, []);
  useEffect(() => {
    if (CATEGORY_HOUSE[form.category]) setQHouse(CATEGORY_HOUSE[form.category]);
  }, [form.category]);

  const sig = useMemo(() => {
    const asc = r.houses.find((h) => h.house === 1)?.ruler ?? "";
    const quesited = r.houses.find((h) => h.house === qHouse)?.ruler ?? "";
    const querent = [asc, "moon"].filter((x, i, a) => x && a.indexOf(x) === i && x !== quesited);
    return { querent, quesited };
  }, [r, qHouse]);

  const sigSet = useMemo(() => new Set([...sig.querent, sig.quesited]), [sig]);

  const sigRow = (key: string, label: string) => {
    const pos = r.positions.find((p) => p.key === key);
    const dig = r.dignities.find((d) => d.planet === key);
    const acc = r.accidentals.find((a) => a.planet === key);
    if (!pos) return null;
    return (
      <tr key={key + label}>
        <td><span className="badge">{label}</span></td>
        <td>{P(key)} {t(`planet.${key}`)}{pos.retrograde ? " ℞" : ""}</td>
        <td>{SIGN_GLYPHS[pos.sign]} {formatSignDeg(pos.sign_deg)} · {t(`house.${pos.house ?? "?"}`)}</td>
        <td className={dig && dig.score > 0 ? "score-pos" : dig && dig.score < 0 ? "score-neg" : "dim"}>
          {dig ? dig.score : "—"}
        </td>
        <td className={acc && acc.score > 0 ? "score-pos" : acc && acc.score < 0 ? "score-neg" : "dim"}>
          {acc ? acc.score : "—"}
        </td>
      </tr>
    );
  };

  const sigAspects = r.aspects.filter((a) => sigSet.has(a.p1) && sigSet.has(a.p2));
  const sigReceptions = r.receptions.filter((x) => sigSet.has(x.receiver) && sigSet.has(x.received));

  if (!steps) return null;

  const live = (key: string) => {
    if (key === "considerations") {
      return (
        <div className="row" style={{ gap: 5, marginTop: 8 }}>
          {r.considerations.length === 0 && !(r.moon_voc?.void)
            ? <span className="badge" style={{ color: "var(--ok)" }}>{t("wizard.noWarnings")}</span>
            : r.considerations.map((k) => <span key={k} className="badge warn">{t(`consider.${k}`)}</span>)}
        </div>
      );
    }
    if (key === "significators") {
      return (
        <div style={{ marginTop: 8 }}>
          <div className="row" style={{ marginBottom: 8 }}>
            <label className="dim" style={{ fontSize: 12.5 }}>{t("wizard.quesitedHouse")}</label>
            <select value={qHouse} onChange={(e) => setQHouse(+e.target.value)}>
              {Array.from({ length: 12 }, (_, i) => i + 1).map((n) => (
                <option key={n} value={n}>{t(`house.${n}`)}</option>
              ))}
            </select>
            {CATEGORY_HOUSE[form.category] && (
              <span className="dim" style={{ fontSize: 12 }}>
                （{t(`category.${form.category}`)} → {t(`house.${CATEGORY_HOUSE[form.category]}`)}）
              </span>
            )}
          </div>
          <table className="data">
            <thead><tr><th></th><th>{t("wizard.significator")}</th><th>{t("chart.degree")}</th>
              <th>{t("wizard.essScore")}</th><th>{t("wizard.accScore")}</th></tr></thead>
            <tbody>
              {sig.querent.map((k) => sigRow(k, t("wizard.querent")))}
              {sigRow(sig.quesited, t("wizard.quesited"))}
            </tbody>
          </table>
        </div>
      );
    }
    if (key === "condition") {
      const rows = r.accidentals.filter((a) => sigSet.has(a.planet));
      return (
        <div style={{ marginTop: 8 }}>
          {rows.map((a) => (
            <div key={a.planet} className="row" style={{ gap: 5, marginBottom: 4 }}>
              <span style={{ minWidth: 60 }}>{P(a.planet)} {t(`planet.${a.planet}`)}</span>
              {a.items.map((it, i) => (
                <span key={i} className="badge" style={{
                  color: it.score > 0 ? "var(--ok)" : it.score < 0 ? "var(--danger)" : undefined }}>
                  {it.key.startsWith("house_") ? t(`house.${it.key.slice(6)}`) : t(`acc.${it.key}`)}
                </span>
              ))}
            </div>
          ))}
        </div>
      );
    }
    if (key === "connection" || key === "timing") {
      return (
        <div style={{ marginTop: 8 }}>
          {sigAspects.length === 0
            ? <div className="dim" style={{ fontSize: 12.5 }}>{t("wizard.noAspects")}</div>
            : (
              <table className="data"><tbody>
                {sigAspects.map((a, i) => (
                  <tr key={i}>
                    <td>{P(a.p1)} {t(`planet.${a.p1}`)}</td>
                    <td>{t(`aspect.${a.aspect}`)}</td>
                    <td>{P(a.p2)} {t(`planet.${a.p2}`)}</td>
                    <td className="dim">{a.orbit.toFixed(2)}°</td>
                    <td>{a.applying === true
                      ? <span className="badge gold">{t("chart.applying")}</span>
                      : a.applying === false ? <span className="badge">{t("chart.separating")}</span> : null}</td>
                  </tr>
                ))}
              </tbody></table>
            )}
          {key === "connection" && sigReceptions.length > 0 && (
            <div className="row" style={{ gap: 5, marginTop: 6 }}>
              {sigReceptions.map((x, i) => (
                <span key={i} className="badge gold">
                  {P(x.receiver)} {t("dignity.reception")} {P(x.received)}（{t(`dignity.${x.dignity}`)}）
                  {x.mutual ? ` · ${t("dignity.mutual_reception")}` : ""}
                </span>
              ))}
            </div>
          )}
          {key === "connection" && r.moon_voc?.void && (
            <div className="badge warn" style={{ marginTop: 6 }}>{t("consider.moon_void")}</div>
          )}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="panel" data-tour-id="panel-wizard">
      <h3>🧭 {t("wizard.title")}</h3>
      {steps.map((s, i) => (
        <div key={s.key} className={`wizard-step ${open === i ? "open" : ""}`}>
          <div className="wizard-head" onClick={() => setOpen(open === i ? -1 : i)}>
            <span className="wizard-num">{i + 1}</span>
            <span style={{ fontWeight: 600 }}>{t(`wizard.step.${s.key}`)}</span>
            <span className="dim" style={{ marginLeft: "auto" }}>{open === i ? "▾" : "▸"}</span>
          </div>
          {open === i && (
            <div className="wizard-body">
              <ul className="ref-notes" style={{ fontSize: 13 }}>
                {s.points.map((x, j) => <li key={j}>{x}</li>)}
              </ul>
              {live(s.key)}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
