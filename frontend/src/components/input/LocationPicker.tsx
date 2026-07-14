import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { api, type City, type SavedLocation } from "../../api/client";
import { useChartStore } from "../../stores/chartStore";
import { MapPicker } from "./MapPicker";

type Tab = "city" | "coords" | "map";

/** 地点输入：城市搜索 / 坐标解析 / 地图（M3）三选项卡 + 收藏地点。 */
export function LocationPicker() {
  const { t } = useTranslation();
  const { input, setInput } = useChartStore();
  const [tab, setTab] = useState<Tab>("city");
  const [q, setQ] = useState("");
  const [cities, setCities] = useState<City[]>([]);
  const [coordsText, setCoordsText] = useState("");
  const [parseErr, setParseErr] = useState(false);
  const [saved, setSaved] = useState<SavedLocation[]>([]);

  useEffect(() => {
    void api.savedLocations().then(setSaved).catch(() => setSaved([]));
  }, []);

  useEffect(() => {
    const id = setTimeout(() => {
      if (q.trim()) void api.searchCities(q).then(setCities).catch(() => setCities([]));
      else setCities([]);
    }, 200);
    return () => clearTimeout(id);
  }, [q]);

  const pick = (lng: number, lat: number, tz: string) => {
    setInput({ lng, lat, tz_str: tz });
    setCities([]);
    setQ("");
  };

  const onParseCoords = async () => {
    if (!coordsText.trim()) return;
    const r = await api.parseCoords(coordsText);
    if (r.ok) {
      setParseErr(false);
      setInput({ lat: r.lat, lng: r.lng, tz_str: r.tz_str || input.tz_str });
    } else setParseErr(true);
  };

  const onSaveLocation = async () => {
    const name = window.prompt(t("input.saveLocation"), "");
    if (!name) return;
    const loc = await api.addLocation({ name, lng: input.lng, lat: input.lat, tz_str: input.tz_str });
    setSaved((s) => [...s, loc]);
  };

  return (
    <div className="col" data-tour-id="input-location">
      <div className="field">
        <label>{t("input.location")}</label>
        <div className="tabs">
          {(["city", "coords", "map"] as Tab[]).map((k) => (
            <button key={k} className={`tab ${tab === k ? "active" : ""}`}
              onClick={() => setTab(k)} data-tour-id={`location-tab-${k}`}>
              {t(`input.${k}Tab`)}
            </button>
          ))}
        </div>
      </div>

      {tab === "city" && (
        <div className="col">
          <input placeholder={t("input.citySearch")} value={q} onChange={(e) => setQ(e.target.value)} />
          {cities.length > 0 && (
            <div className="panel" style={{ padding: 4, margin: 0, maxHeight: 200, overflow: "auto" }}>
              {cities.map((c) => (
                <div key={`${c.name}${c.lng}`} className="list-row" style={{ cursor: "pointer" }}
                  onClick={() => pick(c.lng, c.lat, c.tz_str)}>
                  <span>{c.name_zh || c.name} <span className="dim">{c.name} · {c.country}</span></span>
                  <span className="dim">{c.lat.toFixed(2)}, {c.lng.toFixed(2)}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === "coords" && (
        <div className="col">
          <input placeholder={t("input.coordsText")} value={coordsText}
            onChange={(e) => setCoordsText(e.target.value)}
            onBlur={onParseCoords} onKeyDown={(e) => e.key === "Enter" && onParseCoords()} />
          {parseErr && <div className="error-box">{t("input.parseError")}</div>}
        </div>
      )}

      {tab === "map" && (
        <div className="col">
          <MapPicker lat={input.lat} lng={input.lng}
            onPick={(la, ln) => {
              setInput({ lat: la, lng: ln });
              void api.tzAt(la, ln).then((r) => r.tz_str && setInput({ tz_str: r.tz_str })).catch(() => undefined);
            }} />
          <div className="dim" style={{ fontSize: 12 }}>{t("input.mapHint")}</div>
        </div>
      )}

      <div className="row">
        <span className="badge">{input.lat.toFixed(4)}, {input.lng.toFixed(4)}</span>
        <span className="badge">{t("input.timezone")}: {input.tz_str}</span>
        <button className="ghost" onClick={onSaveLocation} data-tour-id="location-save">☆ {t("input.saveLocation")}</button>
      </div>

      {saved.length > 0 && (
        <div className="row">
          <span className="dim">{t("input.savedLocations")}:</span>
          {saved.map((l) => (
            <button key={l.id} className="ghost" onClick={() => pick(l.lng, l.lat, l.tz_str)}>
              {l.name}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
