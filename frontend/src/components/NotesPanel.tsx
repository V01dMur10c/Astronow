import { useState } from "react";
import { useTranslation } from "react-i18next";
import type { Note } from "../api/client";
import { useChartStore } from "../stores/chartStore";
import { PLANET_GLYPHS } from "../utils/format";

const PLANET_KEYS = ["sun", "moon", "mercury", "venus", "mars", "jupiter", "saturn"];

/** 定位笔记：可挂宫位/行星/整盘（相位锚点 M2 加）。 */
export function NotesPanel() {
  const { t } = useTranslation();
  const { notes, addNote, removeNote } = useChartStore();
  const [targetType, setTargetType] = useState<Note["target_type"]>("chart");
  const [targetKey, setTargetKey] = useState("");
  const [text, setText] = useState("");

  const submit = () => {
    if (!text.trim()) return;
    addNote({ target_type: targetType, target_key: targetType === "chart" ? "" : targetKey, text: text.trim() });
    setText("");
  };

  const label = (n: Note) => {
    if (n.target_type === "house") return t(`house.${n.target_key}`);
    if (n.target_type === "planet") return `${PLANET_GLYPHS[n.target_key] ?? ""} ${t(`planet.${n.target_key}`)}`;
    if (n.target_type === "aspect") return n.target_key;
    return t("notes.target.chart");
  };

  return (
    <div className="panel" data-tour-id="panel-notes">
      <h3>{t("notes.title")}</h3>
      <div className="row" style={{ marginBottom: 8 }}>
        <select value={targetType} onChange={(e) => {
          const v = e.target.value as Note["target_type"];
          setTargetType(v);
          setTargetKey(v === "house" ? "1" : v === "planet" ? "sun" : "");
        }}>
          {(["chart", "house", "planet"] as const).map((k) => (
            <option key={k} value={k}>{t(`notes.target.${k}`)}</option>
          ))}
        </select>
        {targetType === "house" && (
          <select value={targetKey} onChange={(e) => setTargetKey(e.target.value)}>
            {Array.from({ length: 12 }, (_, i) => String(i + 1)).map((h) => (
              <option key={h} value={h}>{t(`house.${h}`)}</option>
            ))}
          </select>
        )}
        {targetType === "planet" && (
          <select value={targetKey} onChange={(e) => setTargetKey(e.target.value)}>
            {PLANET_KEYS.map((p) => <option key={p} value={p}>{t(`planet.${p}`)}</option>)}
          </select>
        )}
      </div>
      <div className="row">
        <input style={{ flex: 1 }} placeholder={t("notes.placeholder")} value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && submit()} />
        <button className="primary" onClick={submit}>{t("notes.add")}</button>
      </div>
      {notes.length === 0
        ? <div className="dim" style={{ marginTop: 8 }}>{t("notes.empty")}</div>
        : notes.map((n, i) => (
          <div key={i} className="list-row">
            <span><span className="badge">{label(n)}</span> {n.text}</span>
            <button className="ghost" onClick={() => removeNote(i)}>✕</button>
          </div>
        ))}
    </div>
  );
}
