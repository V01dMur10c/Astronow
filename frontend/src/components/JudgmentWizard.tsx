import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import type { ChartResult } from "../api/client";
import { useChartStore } from "../stores/chartStore";
import { PLANET_GLYPHS, SIGN_GLYPHS, formatSignDeg } from "../utils/format";

const STEP_KEYS = ["question", "considerations", "significators",
  "condition", "connection", "synthesis", "timing"] as const;

const CATEGORY_HOUSE: Record<string, number> = {
  wealth: 2, marriage: 7, career: 10, lawsuit: 7, lost: 2, illness: 6,
  pregnancy: 5, property: 4, travel: 9, education: 9, truth: 3,
};

// 判断流程要点（流传共识的技术操作，无举例、无括注）。
const POINTS: Record<string, Record<string, string[]>> = {
  "zh-CN": {
    question: [
      "问卜者由第一宫代表",
      "将所问之事归入其对应宫位",
      "问他人之事时转宫，将起始宫视为第一宫顺数",
      "设定默认结果：星盘不干预时事情本来的走向",
      "将模糊的问题重构为可直接判断的问题",
    ],
    considerations: [
      "检查上升度数是否过早或过晚",
      "检查月亮是否空虚",
      "检查月亮是否在燃烧途",
      "检查土星是否落于第一宫或第七宫",
      "将警示结合语境权衡，而非直接否决",
    ],
    significators: [
      "问卜者取第一宫主星与月亮",
      "所问之事取其宫位的宫主星",
      "诉讼与竞赛问题不以月亮作问卜者共同征象星",
      "关系问题中男方加太阳、女方加金星",
      "若月亮守护所问宫位，则月亮归所问之事",
    ],
    condition: [
      "先看必然尊贵，判断品质",
      "庙旺为有力，陷落为受损，无尊贵为游离",
      "再看偶然尊贵，判断行动能力",
      "角宫有力，果宫无力，顺行、快速、脱离日光为佳",
      "品质与行动能力分别评估",
    ],
    connection: [
      "寻找双方征象星之间的入相位",
      "考量接纳关系，判断相位能否促成",
      "检查是否存在阻碍或禁止",
      "留意光线传递与光线收集",
      "无相位时，考察位置变化与状态改变",
    ],
    synthesis: [
      "多数证据即可判断，不必所有征象一致",
      "星盘不回答未被问及之事",
      "结合默认结果权衡所需证据的强度",
      "相位类型决定难易：拱相顺利、刑相费力、冲相有代价",
      "从主要征象星得出结论，不引入多余角色",
    ],
    timing: [
      "入相位距精确成相的度数即时间单位数",
      "时间单位由征象星所在星座与宫位共同决定",
      "基本星座与角宫偏快，固定星座与果宫偏慢",
      "所示时间指向决定的时刻",
    ],
  },
  en: {
    question: [
      "The querent is shown by the first house",
      "Assign the quesited to its proper house",
      "Turn the chart for another's affairs, counting the starting house as the first",
      "Set the default outcome the chart would show without intervention",
      "Reframe a vague question into one that can be judged directly",
    ],
    considerations: [
      "Check whether the Ascendant is too early or too late",
      "Check whether the Moon is void of course",
      "Check whether the Moon is in the Via Combusta",
      "Check whether Saturn is in the first or seventh house",
      "Weigh warnings in context rather than dismissing them outright",
    ],
    significators: [
      "The querent takes the first-house ruler and the Moon",
      "The quesited takes the ruler of its house",
      "Do not give the Moon to the querent in lawsuits and contests",
      "Add the Sun for a man, Venus for a woman in relationship questions",
      "If the Moon rules the quesited house, it belongs to the quesited",
    ],
    condition: [
      "Read essential dignity first to judge quality",
      "Domicile and exaltation are strong, detriment and fall are damaged, none is peregrine",
      "Read accidental dignity next to judge the capacity to act",
      "Angular is strong, cadent is weak; direct, swift and free of the Sun are favorable",
      "Weigh quality and capacity to act separately",
    ],
    connection: [
      "Look for an applying aspect between the two significators",
      "Weigh reception to judge whether the aspect perfects",
      "Check for prohibition or refranation",
      "Watch for translation and collection of light",
      "With no aspect, examine changes of sign, house and state",
    ],
    synthesis: [
      "The weight of evidence suffices; not every testimony need agree",
      "The chart does not answer what was not asked",
      "Weigh the strength of evidence against the default outcome",
      "Aspect type sets ease: trine easy, square laborious, opposition costly",
      "Conclude from the main significators without adding needless parties",
    ],
    timing: [
      "Degrees to the exact aspect give the number of time units",
      "The unit is set by the significator's sign and house together",
      "Cardinal signs and angles are faster, fixed signs and cadent houses slower",
      "The time shown points to the moment of decision",
    ],
  },
};

const P = (k: string) => PLANET_GLYPHS[k] ?? "";

/** 解卦向导（bare，供 PanelBoard 包裹）：七步古典流程，联动实盘数据。 */
export function JudgmentWizard({ r }: { r: ChartResult }) {
  const { t, i18n } = useTranslation();
  const lang = i18n.language.startsWith("zh") ? "zh-CN" : "en";
  const form = useChartStore((s) => s.form);
  const [open, setOpen] = useState(0);
  const [qHouse, setQHouse] = useState<number>(CATEGORY_HOUSE[form.category] ?? 7);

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
  const sigAspects = r.aspects.filter((a) => sigSet.has(a.p1) && sigSet.has(a.p2));
  const sigReceptions = r.receptions.filter((x) => sigSet.has(x.receiver) && sigSet.has(x.received));

  const sigRow = (key: string, label: string) => {
    const pos = r.positions.find((p) => p.key === key);
    const dig = r.dignities.find((d) => d.planet === key);
    const acc = r.accidentals.find((a) => a.planet === key);
    if (!pos) return null;
    return (
      <tr key={key + label}>
        <td><span className="badge">{label}</span></td>
        <td style={{ whiteSpace: "nowrap" }}>{P(key)} {t(`planet.${key}`)}{pos.retrograde ? " ℞" : ""}</td>
        <td style={{ whiteSpace: "nowrap" }}>{SIGN_GLYPHS[pos.sign]} {formatSignDeg(pos.sign_deg)} · {t(`house.${pos.house ?? "?"}`)}</td>
        <td className={dig && dig.score > 0 ? "score-pos" : dig && dig.score < 0 ? "score-neg" : "dim"}>{dig ? dig.score : "—"}</td>
        <td className={acc && acc.score > 0 ? "score-pos" : acc && acc.score < 0 ? "score-neg" : "dim"}>{acc ? acc.score : "—"}</td>
      </tr>
    );
  };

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
                    <td style={{ whiteSpace: "nowrap" }}>{P(a.p1)} {t(`planet.${a.p1}`)}</td>
                    <td style={{ whiteSpace: "nowrap" }}>{t(`aspect.${a.aspect}`)}</td>
                    <td style={{ whiteSpace: "nowrap" }}>{P(a.p2)} {t(`planet.${a.p2}`)}</td>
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
                  {P(x.receiver)} {t("dignity.reception")} {P(x.received)} · {t(`dignity.${x.dignity}`)}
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
    <div data-tour-id="panel-wizard">
      {STEP_KEYS.map((key, i) => (
        <div key={key} className={`wizard-step ${open === i ? "open" : ""}`}>
          <div className="wizard-head" onClick={() => setOpen(open === i ? -1 : i)}>
            <span className="wizard-num">{i + 1}</span>
            <span style={{ fontWeight: 600 }}>{t(`wizard.step.${key}`)}</span>
            <span className="dim" style={{ marginLeft: "auto" }}>{open === i ? "▾" : "▸"}</span>
          </div>
          {open === i && (
            <div className="wizard-body">
              <ul className="ref-notes" style={{ fontSize: 13 }}>
                {POINTS[lang][key].map((x, j) => <li key={j}>{x}</li>)}
              </ul>
              {live(key)}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
