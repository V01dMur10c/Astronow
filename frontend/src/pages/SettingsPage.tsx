import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { availableLanguages } from "../i18n";
import { useSettingsStore } from "../stores/settingsStore";

const DISPLAY_KEYS = ["positions", "houses", "aspects", "dignities", "accidentals",
  "considerations", "receptions", "lunarPhase"];

export function SettingsPage() {
  const { t } = useTranslation();
  const { settings, update, toggleDisplay, resetLayout } = useSettingsStore();
  const [version, setVersion] = useState("");
  useEffect(() => {
    void fetch("/api/health").then((r) => r.json())
      .then((d) => setVersion(d.version ?? "")).catch(() => undefined);
  }, []);
  if (!settings) return null;

  return (
    <div data-tour-id="page-settings">
      <div className="panel">
        <h3>{t("settings.title")}</h3>
        <div className="col" style={{ maxWidth: 420 }}>
          <div className="field">
            <label>{t("settings.language")}</label>
            <select value={settings.language} onChange={(e) => void update({ language: e.target.value })}>
              {availableLanguages.map((l) => <option key={l.code} value={l.code}>{l.name}</option>)}
            </select>
          </div>
          <div className="field">
            <label>{t("settings.theme")}</label>
            <select value={settings.theme}
              onChange={(e) => void update({ theme: e.target.value as "dark" | "light" })}>
              <option value="dark">{t("settings.theme.dark")}</option>
              <option value="light">{t("settings.theme.light")}</option>
            </select>
          </div>
          <div className="field">
            <label>{t("settings.houseSystem")}</label>
            <select value={settings.house_system} onChange={(e) => void update({ house_system: e.target.value })}>
              {["R", "P", "W", "K", "A", "C"].map((h) => <option key={h} value={h}>{t(`houseSystem.${h}`)}</option>)}
            </select>
          </div>
          <div className="field">
            <label>{t("settings.pointSet")}</label>
            <select value={settings.point_set}
              onChange={(e) => void update({ point_set: e.target.value as "classical" | "modern" })}>
              <option value="classical">{t("settings.pointSet.classical")}</option>
              <option value="modern">{t("settings.pointSet.modern")}</option>
            </select>
          </div>
        </div>
      </div>

      <div className="panel">
        <h3>{t("settings.display")}</h3>
        <div className="col">
          {DISPLAY_KEYS.map((k) => (
            <label key={k} className="row" style={{ cursor: "pointer" }}>
              <input type="checkbox" checked={!!settings.display[k]}
                onChange={() => void toggleDisplay(k)} />
              {t(`settings.display.${k}`)}
            </label>
          ))}
        </div>
      </div>
      <div className="panel">
        <h3>{t("settings.layout")}</h3>
        <div className="dim" style={{ fontSize: 12.5, marginBottom: 10 }}>{t("settings.layoutHint")}</div>
        <button className="ghost" onClick={() => void resetLayout()}>↺ {t("settings.resetLayout")}</button>
      </div>

      <div className="dim" style={{ fontSize: 12, padding: "4px 2px" }}>
        ✶ AstroNow v{version || "?"} · AGPL-3.0 · kerykeion / Swiss Ephemeris / GeoNames / OpenStreetMap
      </div>
    </div>
  );
}
