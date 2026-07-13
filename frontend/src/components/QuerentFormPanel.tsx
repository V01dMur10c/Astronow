import { useTranslation } from "react-i18next";
import { useChartStore } from "../stores/chartStore";

const CATEGORIES = ["", "wealth", "marriage", "career", "lawsuit", "lost", "illness", "travel", "education", "other"];

/** 问占信息选填表单（F5）。 */
export function QuerentFormPanel() {
  const { t } = useTranslation();
  const { form, setForm } = useChartStore();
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
              onChange={(e) => setForm({ category: e.target.value })}>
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
      </div>
    </div>
  );
}
