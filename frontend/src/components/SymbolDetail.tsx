import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useUiStore } from "../stores/uiStore";
import { PLANET_GLYPHS, SIGN_GLYPHS } from "../utils/format";

export interface SymbolRef { kind: "planet" | "house" | "sign" | "aspect"; key: string }

interface Entry { qualities?: string; significations?: string[]; body?: string; notes?: string[] }
interface AllRefs { houses: Record<string, Entry>; planets: Record<string, Entry> }

// 教科书章节 PDF 页（跳转用）
const CHAPTER_PAGE: Record<string, number> = { planet: 70, house: 40, sign: 90, aspect: 169 };

const SIGN_ELEMENT: Record<string, string> = {
  aries: "fire", leo: "fire", sagittarius: "fire",
  taurus: "earth", virgo: "earth", capricorn: "earth",
  gemini: "air", libra: "air", aquarius: "air",
  cancer: "water", scorpio: "water", pisces: "water",
};
const SIGN_QUALITY: Record<string, string> = {
  aries: "cardinal", cancer: "cardinal", libra: "cardinal", capricorn: "cardinal",
  taurus: "fixed", leo: "fixed", scorpio: "fixed", aquarius: "fixed",
  gemini: "mutable", virgo: "mutable", sagittarius: "mutable", pisces: "mutable",
};

/** 符号详情：非阻塞浮窗（空格呼出），可拖拽、Esc 关闭，支持跳转教科书。 */
export function SymbolDetail({ symbol, refs, onClose }: {
  symbol: SymbolRef; refs: AllRefs | null; onClose: () => void;
}) {
  const { t } = useTranslation();
  const requestStudy = useUiStore((s) => s.requestStudy);
  const [pos, setPos] = useState({ x: window.innerWidth - 380, y: 90 });
  const drag = useRef<{ px: number; py: number; x: number; y: number } | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const onDown = (e: React.PointerEvent) => {
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
    drag.current = { px: e.clientX, py: e.clientY, x: pos.x, y: pos.y };
  };
  const onMove = (e: React.PointerEvent) => {
    if (!drag.current) return;
    const d = drag.current;
    setPos({ x: d.x + e.clientX - d.px, y: d.y + e.clientY - d.py });
  };
  const onUp = () => (drag.current = null);

  const { kind, key } = symbol;
  let title = "";
  let qualities: string | undefined;
  let significations: string[] = [];
  let body: string | undefined;
  let notes: string[] = [];

  if (kind === "planet") {
    title = `${PLANET_GLYPHS[key] ?? ""} ${t(`planet.${key}`)}`;
    const e = refs?.planets[key];
    qualities = e?.qualities; significations = e?.significations ?? []; body = e?.body; notes = e?.notes ?? [];
  } else if (kind === "house") {
    title = t(`house.${key}`);
    const e = refs?.houses[key];
    significations = e?.significations ?? []; body = e?.body; notes = e?.notes ?? [];
  } else if (kind === "sign") {
    title = `${SIGN_GLYPHS[key] ?? ""} ${t(`sign.${key}`)}`;
    qualities = `${t(`element.${SIGN_ELEMENT[key]}`)} · ${t(`quality.${SIGN_QUALITY[key]}`)}`;
  } else {
    title = t(`aspect.${key}`);
    notes = [t("gloss.applying"), t("gloss.separating")];
  }

  const jump = () => requestStudy(CHAPTER_PAGE[kind] ?? 1);

  return (
    <div className="symbol-detail" style={{ left: pos.x, top: pos.y }}>
      <div className="sd-head" onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerLeave={onUp}>
        <span className="sd-title">{title}</span>
        <button className="sd-x" onClick={onClose} title={t("detail.close")}>✕</button>
      </div>
      <div className="sd-body">
        {qualities && <div><span className="badge gold">{qualities}</span></div>}
        {significations.length > 0 && (
          <div className="row" style={{ gap: 5, marginTop: 6 }}>
            {significations.map((x, i) => <span key={i} className="badge">{x}</span>)}
          </div>
        )}
        {body && <div style={{ marginTop: 8, fontSize: 12.5 }}><b>{t("detail.body")}</b>：{body}</div>}
        {notes.length > 0 && (
          <ul className="ref-notes" style={{ marginTop: 6 }}>
            {notes.map((x, i) => <li key={i}>{x}</li>)}
          </ul>
        )}
        <button className="ghost sd-book" onClick={jump}>📖 {t("detail.textbook")}</button>
      </div>
    </div>
  );
}
