import { useEffect, useRef, useState } from "react";

const MIN = 0.5, MAX = 8;
const clamp = (v: number) => Math.min(MAX, Math.max(MIN, v));

/** 星盘缩放视口：滚轮缩放（以光标为中心）、拖拽平移、双击复位、按钮控制。 */
export function ChartWheel({ svg }: { svg: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [t, setT] = useState({ s: 1, x: 0, y: 0 });
  const drag = useRef<{ px: number; py: number; x: number; y: number } | null>(null);

  // 非被动 wheel 监听（React 合成事件无法 preventDefault）
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const rect = el.getBoundingClientRect();
      const cx = e.clientX - rect.left, cy = e.clientY - rect.top;
      setT((t) => {
        const s = clamp(t.s * (e.deltaY < 0 ? 1.15 : 1 / 1.15));
        const k = s / t.s;
        return { s, x: cx - (cx - t.x) * k, y: cy - (cy - t.y) * k };
      });
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  const onPointerDown = (e: React.PointerEvent) => {
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
    drag.current = { px: e.clientX, py: e.clientY, x: t.x, y: t.y };
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (!drag.current) return;
    const d = drag.current;
    setT((t) => ({ ...t, x: d.x + e.clientX - d.px, y: d.y + e.clientY - d.py }));
  };
  const endDrag = () => (drag.current = null);
  const reset = () => setT({ s: 1, x: 0, y: 0 });
  const zoomBy = (f: number) => {
    const el = box.current;
    const rect = el?.getBoundingClientRect();
    const cx = (rect?.width ?? 0) / 2, cy = (rect?.height ?? 0) / 2;
    setT((t) => {
      const s = clamp(t.s * f);
      const k = s / t.s;
      return { s, x: cx - (cx - t.x) * k, y: cy - (cy - t.y) * k };
    });
  };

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
        className="wheel-inner"
        style={{ transform: `translate(${t.x}px, ${t.y}px) scale(${t.s})` }}
        dangerouslySetInnerHTML={{ __html: svg }}
      />
      <div className="wheel-controls">
        <button className="zbtn" onClick={() => zoomBy(1.25)} title="Zoom in">+</button>
        <button className="zbtn" onClick={() => zoomBy(1 / 1.25)} title="Zoom out">−</button>
        <button className="zbtn" onClick={reset} title="Reset">⌂</button>
        <span className="zoom-badge">{Math.round(t.s * 100)}%</span>
      </div>
    </div>
  );
}
