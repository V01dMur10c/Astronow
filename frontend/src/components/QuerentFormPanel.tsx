import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useChartStore } from "../stores/chartStore";

const CATEGORIES = ["", "wealth", "marriage", "career", "lawsuit", "lost", "illness",
  "pregnancy", "property", "travel", "education", "truth", "other"];

interface Guide { pages: number[]; points: string[] }
interface GuideData { source: { author: string; title: string; edition: string }; guides: Record<string, Guide> }

/** 问占信息选填表单（F5）+ 类别判法指南（Frawley，按需展开）。 */
export function QuerentFormPanel() {
  const { t } = useTranslation();
  const { form, setForm } = useChartStore();
  const [data, setData] = useState<GuideData | null>(null);
  const [showGuide, setShowGuide] = useState(false);

  useEffect(() => {
    void fetch("/api/refs").then((r) => r.json()).then(setData).catch(() => setData(null));
  }, []);

  const guide = data?.guides[form.category];

  return (
    <div className="panel" data-tour-id="panel-form">
      <h3>{t("form.title")}</h3>
      <div className="col">
        <div className="row">
          <div className="field" style={{ flex: 1 }}>
            <label>{t("form.querentName")}</label>
            <input style={{ width: "100%" }} value={form.querent_name}
              onChange={(e) => setForm({ querent_name: e.target.value })} />
          </div>
          <div className="field" style={{ flex: 1 }}>
            <label>{t("form.category")}</label>
            <select style={{ width: "100%" }} value={form.category}
              onChange={(e) => { setForm({ category: e.target.value }); setShowGuide(false); }}>
              {CATEGORIES.map((c) => <option key={c} value={c}>{t(`category.${c}`)}</option>)}
            </select>
          </div>
        </div>
        <div className="field">
          <label>{t("form.question")}</label>
          <input style={{ width: "100%" }} value={form.question}
            onChange={(e) => setForm({ question: e.target.value })} />
        </div>
        <div className="field">
          <label>{t("form.extraInfo")}</label>
          <textarea style={{ width: "100%" }} rows={2} value={form.extra_info}
            onChange={(e) => setForm({ extra_info: e.target.value })} />
        </div>
        {guide && (
          <div>
            <button className="ghost" onClick={() => setShowGuide(!showGuide)}
              data-tour-id="btn-category-guide">
              {showGuide ? "▾" : "▸"} {t("guide.show")}（{t(`category.${form.category}`)}）
            </button>
            {showGuide && (
              <div className="ref-detail" style={{ marginTop: 8 }}>
                <ol className="guide-list">
                  {guide.points.map((x, i) => <li key={i}>{x}</li>)}
                </ol>
                {data && (
                  <div className="dim" style={{ fontSize: 11.5, marginTop: 6 }}>
                    {data.source.author},《{data.source.title}》 · {data.source.edition} · pp.{guide.pages[0]}-{guide.pages[1]}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
