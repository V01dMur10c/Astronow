import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { api, type HouseRefs } from "../api/client";
import { ChartWheel } from "../components/ChartWheel";
import { ConsiderationsBanner } from "../components/ConsiderationsBanner";
import { DateTimeInput } from "../components/input/DateTimeInput";
import { LocationPicker } from "../components/input/LocationPicker";
import { NotesPanel } from "../components/NotesPanel";
import { QuerentFormPanel } from "../components/QuerentFormPanel";
import {
  AspectsTable, DignitiesTable, HousesTable, PositionsTable, ReceptionsTable,
} from "../components/tables/ChartTables";
import { AccidentalsTable } from "../components/tables/AccidentalsTable";
import { JudgmentWizard } from "../components/JudgmentWizard";
import { useChartStore } from "../stores/chartStore";
import { useSettingsStore } from "../stores/settingsStore";
import { formatIsoShort } from "../utils/format";
import { buildReportHtml, DEFAULT_REPORT_OPTIONS, type ReportOptions } from "../utils/report";

export function ChartPage() {
  const { t, i18n } = useTranslation();
  const { input, setInput, result, compute, loading, error, saveArchive, saveAsNew, archiveId,
    form, notes } = useChartStore();
  const settings = useSettingsStore((s) => s.settings);
  const display = settings?.display ?? {};
  const [refs, setRefs] = useState<HouseRefs | null>(null);
  const [showExport, setShowExport] = useState(false);
  const [repOpts, setRepOpts] = useState<ReportOptions>({ ...DEFAULT_REPORT_OPTIONS });

  useEffect(() => {
    void api.getHouseRefs().then(setRefs).catch(() => setRefs(null));
  }, []);

  const onCompute = () => {
    setInput({
      svg_language: i18n.language.startsWith("zh") ? "CN" : "EN",
      svg_theme: settings?.theme === "dark" ? "dark" : "light",
      house_system: input.house_system || settings?.house_system || "R",
      point_set: settings?.point_set ?? "classical",
    });
    void compute();
  };

  return (
    <div>
      <div className="panel">
        <div className="chart-layout">
          <div className="col">
            <div className="field">
              <label>{t("chart.name")}</label>
              <input value={input.name} onChange={(e) => setInput({ name: e.target.value })}
                data-tour-id="input-chart-name" />
            </div>
            <DateTimeInput />
          </div>
          <LocationPicker />
        </div>
        <div className="row" style={{ marginTop: 12 }}>
          <button className="primary" onClick={onCompute} disabled={loading} data-tour-id="btn-compute">
            {loading && <span className="spinner" />}
            {loading ? t("common.loading") : t("chart.compute")}
          </button>
          <select value={input.house_system} onChange={(e) => setInput({ house_system: e.target.value })}
            data-tour-id="select-house-system">
            {["R", "P", "W", "K", "A", "C"].map((h) => <option key={h} value={h}>{t(`houseSystem.${h}`)}</option>)}
          </select>
          {result && (
            <button className="ghost" onClick={() => void saveArchive()} data-tour-id="btn-save-archive">
              {archiveId ? "✓ " : ""}{t("archive.save")}
            </button>
          )}
          {result && archiveId && (
            <button className="ghost" onClick={() => void saveAsNew()} data-tour-id="btn-save-as">
              {t("archive.saveAs")}
            </button>
          )}
          {result && (
            <button className="ghost" data-tour-id="btn-export-report"
              onClick={() => setShowExport(!showExport)}>
              🖨 {t("report.export")}
            </button>
          )}
        </div>
        {error && <div className="error-box">{error}</div>}
        {result && showExport && (
          <div className="export-opts" data-tour-id="export-options">
            {(Object.keys(repOpts) as (keyof ReportOptions)[]).map((k) => (
              <label key={k} className="row" style={{ gap: 6, cursor: "pointer" }}>
                <input type="checkbox" checked={repOpts[k]}
                  onChange={() => setRepOpts({ ...repOpts, [k]: !repOpts[k] })} />
                {t(`report.opt.${k}`)}
              </label>
            ))}
            <button className="primary" style={{ marginLeft: "auto" }}
              onClick={() => {
                const html = buildReportHtml(result, form, notes, t, input.name, repOpts);
                void api.openReport(html, input.name || form.querent_name || "chart");
                setShowExport(false);
              }}>
              {t("report.generate")}
            </button>
          </div>
        )}
      </div>

      {result && display.considerations !== false && <ConsiderationsBanner r={result} />}

      {result && (
        <div className="chart-layout">
          <div>
            <div className="panel wheel-box">
              <ChartWheel svg={result.svg} />
            </div>
            <div className="panel">
              <div className="row">
                <span className="badge gold">{result.meta.is_day ? t("chart.dayChart") : t("chart.nightChart")}</span>
                <span className="badge">{formatIsoShort(result.meta.local_iso)} ({result.meta.tz_str})</span>
                {display.lunarPhase !== false && result.lunar_phase && (
                  <span className="badge">{result.lunar_phase.emoji} {result.lunar_phase.name}</span>
                )}
              </div>
            </div>
            <QuerentFormPanel />
            <JudgmentWizard r={result} />
            <NotesPanel />
          </div>
          <div>
            {display.positions !== false && (
              <div className="panel"><h3>{t("chart.positions")}</h3><PositionsTable r={result} /></div>
            )}
            {display.dignities !== false && (
              <div className="panel"><h3>{t("chart.dignities")}</h3><DignitiesTable r={result} /></div>
            )}
            {display.accidentals !== false && (
              <div className="panel"><h3>{t("chart.accidentals")}</h3><AccidentalsTable r={result} /></div>
            )}
            {display.houses !== false && (
              <div className="panel"><h3>{t("chart.houses")}</h3><HousesTable r={result} refs={refs} /></div>
            )}
            {display.aspects !== false && (
              <div className="panel"><h3>{t("chart.aspects")}</h3><AspectsTable r={result} /></div>
            )}
            {display.receptions && (
              <div className="panel"><h3>{t("dignity.reception")}</h3><ReceptionsTable r={result} /></div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
