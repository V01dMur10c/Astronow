import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { PLANET_GLYPHS, SIGN_GLYPHS, formatSignDeg } from "../utils/format";
import { SymbolDetail, type SymbolRef } from "./SymbolDetail";

const MIN = 0.5, MAX = 8;
const clamp = (v: number) => Math.min(MAX, Math.max(MIN, v));

const SIGN_ABBR: Record<string, string> = {
  Ari: "aries", Tau: "taurus", Gem: "gemini", Can: "cancer", Leo: "leo", Vir: "virgo",
  Lib: "libra", Sco: "scorpio", Sag: "sagittarius", Cap: "capricorn", Aqu: "aquarius", Pis: "pisces",
};
const HOUSE_SLUG: Record<string, number> = {
  First_House: 1, Second_House: 2, Third_House: 3, Fourth_House: 4, Fifth_House: 5,
  Sixth_House: 6, Seventh_House: 7, Eighth_House: 8, Ninth_House: 9, Tenth_House: 10,
  Eleventh_House: 11, Twelfth_House: 12,
};

interface RefEntry { significations: string[]; qualities?: string; body?: string; notes?: string[] }
interface WheelRefs { houses: Record<string, RefEntry>; planets: Record<string, RefEntry> }

let refsCache: Promise<WheelRefs | null> | null = null;
function loadRefs(): Promise<WheelRefs | null> {
  refsCache ??= fetch("/api/refs").then((r) => r.json()).catch(() => null);
  return refsCache;
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** 星盘视口：缩放/平移 + 符号悬停高亮与释义气泡 + 空格呼出详情。 */
export function ChartWheel({ svg }: { svg: string }) {
  const { t } = useTranslation();
  const box = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const tip = useRef<HTMLDivElement>(null);
  const [T, setT] = useState({ s: 1, x: 0, y: 0 });
  const [refsData, setRefsData] = useState<WheelRefs | null>(null);
  const [detail, setDetail] = useState<SymbolRef | null>(null);
  const hoverSym = useRef<SymbolRef | null>(null);
  const drag = useRef<{ px: number; py: number; x: number; y: number } | null>(null);

  useEffect(() => { void loadRefs().then(setRefsData); }, []);

  // 空格：若正悬停某符号，呼出详情浮窗（不阻塞其他操作）
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === "Space" && hoverSym.current) {
        e.preventDefault();
        setDetail(hoverSym.current);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const rect = el.getBoundingClientRect();
      const cx = e.clientX - rect.left, cy = e.clientY - rect.top;
      setT((t0) => {
        const s = clamp(t0.s * (e.deltaY < 0 ? 1.15 : 1 / 1.15));
        const k = s / t0.s;
        return { s, x: cx - (cx - t0.x) * k, y: cy - (cy - t0.y) * k };
      });
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  const onPointerDown = (e: React.PointerEvent) => {
    drag.current = { px: e.clientX, py: e.clientY, x: T.x, y: T.y };
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (!drag.current) return;
    const d = drag.current;
    setT((t0) => ({ ...t0, x: d.x + e.clientX - d.px, y: d.y + e.clientY - d.py }));
  };
  const endDrag = () => (drag.current = null);
  const reset = () => setT({ s: 1, x: 0, y: 0 });
  const zoomBy = (f: number) => {
    const rect = box.current?.getBoundingClientRect();
    const cx = (rect?.width ?? 0) / 2, cy = (rect?.height ?? 0) / 2;
    setT((t0) => {
      const s = clamp(t0.s * f);
      const k = s / t0.s;
      return { s, x: cx - (cx - t0.x) * k, y: cy - (cy - t0.y) * k };
    });
  };

  useEffect(() => {
    const root = inner.current;
    const tipEl = tip.current;
    const boxEl = box.current;
    if (!root || !tipEl || !boxEl) return;

    let refs: WheelRefs | null = null;
    void loadRefs().then((r) => (refs = r));

    const hint = `<div class="tt-key">${esc(t("wheel.hintKey"))}</div>`;
    const show = (html: string) => { tipEl.innerHTML = html + hint; tipEl.style.opacity = "1"; };
    const hide = () => { tipEl.style.opacity = "0"; };
    const move = (e: MouseEvent) => {
      const rect = boxEl.getBoundingClientRect();
      const x = Math.min(e.clientX - rect.left + 14, rect.width - tipEl.offsetWidth - 8);
      const y = Math.min(e.clientY - rect.top + 14, rect.height - tipEl.offsetHeight - 8);
      tipEl.style.transform = `translate(${Math.max(4, x)}px, ${Math.max(4, y)}px)`;
    };
    const teaser = (e?: RefEntry, n = 2) =>
      e ? `<div class="tt-info">${esc(e.significations.slice(0, n).join("；"))}…</div>` : "";

    const wire = (el: Element, html: () => string, sym?: SymbolRef) => {
      const g = el as SVGGElement;
      g.classList.add("kr-hot");
      g.addEventListener("mouseenter", (ev) => { hoverSym.current = sym ?? null; show(html()); move(ev as MouseEvent); });
      g.addEventListener("mousemove", move);
      g.addEventListener("mouseleave", () => { hoverSym.current = null; hide(); });
    };

    for (const g of Array.from(root.querySelectorAll("g"))) {
      const node = g.getAttribute("kr:node");
      if (node === "ChartPoint") {
        const key = (g.getAttribute("kr:slug") ?? "").toLowerCase();
        const sign = SIGN_ABBR[g.getAttribute("kr:sign") ?? ""] ?? "";
        const deg = parseFloat(g.getAttribute("kr:signposition") ?? "0");
        const houseN = HOUSE_SLUG[g.getAttribute("kr:house") ?? ""];
        wire(g, () => `
          <div class="tt-title">${PLANET_GLYPHS[key] ?? ""} ${esc(t(`planet.${key}`))}</div>
          <div>${SIGN_GLYPHS[sign] ?? ""} ${esc(t(`sign.${sign}`))} ${formatSignDeg(deg)}${houseN ? ` · ${esc(t(`house.${houseN}`))}` : ""}</div>
          ${refs?.planets[key]?.qualities ? `<div class="tt-info">${esc(refs.planets[key].qualities!)}</div>` : ""}
          ${teaser(refs?.planets[key])}`,
          ["sun","moon","mercury","venus","mars","jupiter","saturn","uranus","neptune","pluto"].includes(key)
            ? { kind: "planet", key } : undefined);
      } else if (node === "Cusp") {
        const houseN = HOUSE_SLUG[g.getAttribute("kr:slug") ?? ""];
        const sign = SIGN_ABBR[g.getAttribute("kr:sing") ?? ""] ?? "";
        const deg = parseFloat(g.getAttribute("kr:signposition") ?? "0");
        if (!houseN) continue;
        wire(g, () => `
          <div class="tt-title">${esc(t(`house.${houseN}`))}</div>
          <div>${esc(t("house.cusp"))}: ${SIGN_GLYPHS[sign] ?? ""} ${esc(t(`sign.${sign}`))} ${formatSignDeg(deg)}</div>
          ${teaser(refs?.houses[String(houseN)], 3)}`,
          { kind: "house", key: String(houseN) });
      } else if (node === "Aspect") {
        const from = (g.getAttribute("kr:from") ?? "").toLowerCase();
        const to = (g.getAttribute("kr:to") ?? "").toLowerCase();
        const name = (g.getAttribute("kr:aspectname") ?? "").replace(/-/g, "_");
        const orb = g.getAttribute("kr:orb");
        wire(g, () => `
          <div class="tt-title">${esc(t(`aspect.${name}`))}</div>
          <div>${PLANET_GLYPHS[from] ?? ""} ${esc(t(`planet.${from}`))} — ${PLANET_GLYPHS[to] ?? ""} ${esc(t(`planet.${to}`))}</div>
          ${orb ? `<div class="tt-info">${esc(t("chart.aspects"))}: ${parseFloat(orb).toFixed(2)}°</div>` : ""}`,
          { kind: "aspect", key: name });
      } else if (node === "Zodiac") {
        for (const u of Array.from(g.querySelectorAll("use"))) {
          const href = u.getAttribute("xlink:href") ?? u.getAttribute("href") ?? "";
          const sign = SIGN_ABBR[href.replace("#", "")];
          if (!sign) continue;
          const parent = u.parentElement as Element | null;
          if (!parent) continue;
          wire(parent, () => `<div class="tt-title">${SIGN_GLYPHS[sign]} ${esc(t(`sign.${sign}`))}</div>`,
            { kind: "sign", key: sign });
        }
      }
    }
    return hide;
  }, [svg, t]);

  return (
    <div
      ref={box}
      className={`wheel-viewport ${drag.current ? "dragging" : ""}`}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerLeave={endDrag}
      onDoubleClick={reset}
      data-tour-id="chart-wheel"
    >
      <div
        ref={inner}
        className="wheel-inner"
        style={{ transform: `translate(${T.x}px, ${T.y}px) scale(${T.s})` }}
        dangerouslySetInnerHTML={{ __html: svg }}
      />
      <div ref={tip} className="wheel-tooltip" />
      <div className="wheel-controls">
        <button className="zbtn" onClick={() => zoomBy(1.25)} title="Zoom in">+</button>
        <button className="zbtn" onClick={() => zoomBy(1 / 1.25)} title="Zoom out">−</button>
        <button className="zbtn" onClick={reset} title="Reset">⌂</button>
        <span className="zoom-badge">{Math.round(T.s * 100)}%</span>
      </div>
      {detail && <SymbolDetail symbol={detail} refs={refsData} onClose={() => setDetail(null)} />}
    </div>
  );
}
