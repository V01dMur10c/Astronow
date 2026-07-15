/**
 * 教程系统（F8 实装）：高亮遮罩 + 步骤气泡 + 上一步/下一步/跳过。
 * 步骤通过 data-tour-id 定位目标元素；带 page 字段的步骤会先切换页面。
 */
import { createContext, useCallback, useContext, useEffect, useRef, useState,
  type ReactNode } from "react";
import { useTranslation } from "react-i18next";

export interface TourStep {
  tourId: string;
  textKey: string;
  page?: string;
}

interface TourApi {
  start: (steps: TourStep[]) => void;
  stop: () => void;
  active: boolean;
  setPageHandler: (fn: (page: string) => void) => void;
}

const TourContext = createContext<TourApi>({
  start: () => undefined, stop: () => undefined, active: false,
  setPageHandler: () => undefined,
});

export function TourProvider({ children }: { children: ReactNode }) {
  const { t } = useTranslation();
  const [steps, setSteps] = useState<TourStep[]>([]);
  const [idx, setIdx] = useState(-1);
  const [rect, setRect] = useState<DOMRect | null>(null);
  const pageHandler = useRef<(p: string) => void>(() => undefined);

  const active = idx >= 0 && idx < steps.length;
  const step = active ? steps[idx] : null;

  const locate = useCallback(() => {
    if (!step) { setRect(null); return; }
    const el = document.querySelector(`[data-tour-id="${step.tourId}"]`);
    if (el) {
      el.scrollIntoView({ block: "center", behavior: "smooth" });
      setRect(el.getBoundingClientRect());
    } else {
      setRect(null);
    }
  }, [step]);

  useEffect(() => {
    if (!step) return;
    if (step.page) pageHandler.current(step.page);
    // 等页面切换/滚动后定位（两拍）
    const t1 = setTimeout(locate, 60);
    const t2 = setTimeout(locate, 400);
    window.addEventListener("resize", locate);
    return () => { clearTimeout(t1); clearTimeout(t2); window.removeEventListener("resize", locate); };
  }, [step, locate]);

  const start = useCallback((s: TourStep[]) => { setSteps(s); setIdx(0); }, []);
  const stop = useCallback(() => setIdx(-1), []);
  const setPageHandler = useCallback((fn: (p: string) => void) => { pageHandler.current = fn; }, []);

  // 气泡位置：目标下方，越界则上方/夹紧
  const bubble = (() => {
    if (!rect) return { left: window.innerWidth / 2 - 160, top: window.innerHeight / 2 - 80 };
    const W = 330, H = 150;
    let left = Math.min(Math.max(10, rect.left), window.innerWidth - W - 10);
    let top = rect.bottom + 12;
    if (top + H > window.innerHeight) top = Math.max(10, rect.top - H - 12);
    return { left, top };
  })();

  return (
    <TourContext.Provider value={{ start, stop, active, setPageHandler }}>
      {children}
      {active && step && (
        <div className="tour-overlay" onClick={stop}>
          {rect && (
            <div className="tour-spot" style={{
              left: rect.left - 6, top: rect.top - 6,
              width: rect.width + 12, height: rect.height + 12,
            }} />
          )}
          <div className="tour-bubble" style={bubble} onClick={(e) => e.stopPropagation()}>
            <div className="tour-progress">{idx + 1} / {steps.length}</div>
            <div className="tour-text">{t(step.textKey)}</div>
            <div className="row" style={{ marginTop: 10, justifyContent: "flex-end", gap: 8 }}>
              <button className="ghost" onClick={stop}>{t("tour.skip")}</button>
              {idx > 0 && (
                <button className="ghost" onClick={() => setIdx(idx - 1)}>{t("tour.prev")}</button>
              )}
              <button className="primary" onClick={() =>
                idx + 1 < steps.length ? setIdx(idx + 1) : stop()}>
                {idx + 1 < steps.length ? t("tour.next") : t("tour.done")}
              </button>
            </div>
          </div>
        </div>
      )}
    </TourContext.Provider>
  );
}

export function useTour(): TourApi {
  return useContext(TourContext);
}

/** 默认导览：完整走一遍核心工作流。 */
export const DEFAULT_TOUR: TourStep[] = [
  { tourId: "sidebar", textKey: "tour.s.welcome", page: "chart" },
  { tourId: "input-datetime", textKey: "tour.s.datetime", page: "chart" },
  { tourId: "input-location", textKey: "tour.s.location" },
  { tourId: "btn-compute", textKey: "tour.s.compute" },
  { tourId: "chart-wheel", textKey: "tour.s.wheel" },
  { tourId: "panel-form", textKey: "tour.s.form" },
  { tourId: "panel-wizard", textKey: "tour.s.wizard" },
  { tourId: "table-dignities", textKey: "tour.s.dignities" },
  { tourId: "btn-save-archive", textKey: "tour.s.save" },
  { tourId: "btn-export-report", textKey: "tour.s.report" },
  { tourId: "nav-reference", textKey: "tour.s.reference" },
  { tourId: "nav-study", textKey: "tour.s.study" },
];
