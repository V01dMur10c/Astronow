import { useRef, useState, type ReactNode } from "react";
import { useSettingsStore } from "../stores/settingsStore";

export interface BoardItem {
  id: string;
  title: ReactNode;
  node: ReactNode;
  tourId?: string;
  defaultWidth?: number;
}

const SNAP = [25, 33.33, 50, 66.67, 100];
const snap = (w: number) => {
  for (const s of SNAP) if (Math.abs(w - s) < 2.5) return s;
  return Math.round(w);
};
const clampW = (w: number) => Math.min(100, Math.max(25, w));

/**
 * 自由布局面板容器：flex 自动换行对齐；
 * 拖标题重排、拖右边缘调宽（吸附到 25/33/50/66/100%）、点箭头折叠；
 * 顺序/折叠/宽度持久化到 settings.layout[page]，可在设置页重置。
 */
export function PanelBoard({ items, page = "chart" }: { items: BoardItem[]; page?: string }) {
  const { settings, saveLayout } = useSettingsStore();
  const layout = settings?.layout?.[page] ?? {};
  const collapsed: Record<string, boolean> = layout.collapsed ?? {};
  const savedOrder: string[] = layout.order ?? [];
  const widths: Record<string, number> = layout.widths ?? {};

  const boardRef = useRef<HTMLDivElement>(null);
  const [dragId, setDragId] = useState<string | null>(null);
  const [overId, setOverId] = useState<string | null>(null);
  const [live, setLive] = useState<{ id: string; w: number } | null>(null);
  const resize = useRef<{ id: string; startX: number; startW: number; boardW: number } | null>(null);

  const ids = items.map((i) => i.id);
  const order = [
    ...savedOrder.filter((id) => ids.includes(id)),
    ...ids.filter((id) => !savedOrder.includes(id)),
  ];
  const byId = new Map(items.map((i) => [i.id, i]));

  const persist = (patch: Partial<{ order: string[]; collapsed: Record<string, boolean>; widths: Record<string, number> }>) =>
    void saveLayout(page, { order, collapsed, widths, ...patch });

  const toggle = (id: string) => persist({ collapsed: { ...collapsed, [id]: !collapsed[id] } });

  const drop = (targetId: string) => {
    if (dragId && dragId !== targetId) {
      const o = order.filter((id) => id !== dragId);
      o.splice(o.indexOf(targetId), 0, dragId);
      persist({ order: o });
    }
    setDragId(null);
    setOverId(null);
  };

  const onResizeDown = (e: React.PointerEvent, id: string) => {
    e.stopPropagation();
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
    resize.current = {
      id, startX: e.clientX, startW: widths[id] ?? (byId.get(id)?.defaultWidth ?? 50),
      boardW: boardRef.current?.clientWidth ?? 1,
    };
    setLive({ id, w: widths[id] ?? (byId.get(id)?.defaultWidth ?? 50) });
  };
  const onResizeMove = (e: React.PointerEvent) => {
    const rz = resize.current;
    if (!rz) return;
    const dPct = ((e.clientX - rz.startX) / rz.boardW) * 100;
    setLive({ id: rz.id, w: clampW(rz.startW + dPct) });
  };
  const onResizeUp = () => {
    const rz = resize.current;
    if (rz && live) persist({ widths: { ...widths, [rz.id]: snap(live.w) } });
    resize.current = null;
    setLive(null);
  };

  return (
    <div className="board" ref={boardRef}>
      {order.map((id) => {
        const it = byId.get(id);
        if (!it) return null;
        const isCollapsed = !!collapsed[id];
        const w = live?.id === id ? live.w : (widths[id] ?? it.defaultWidth ?? 50);
        return (
          <div key={id}
            className={`panel board-panel ${isCollapsed ? "collapsed" : ""} ${overId === id ? "drag-over" : ""} ${dragId === id ? "dragging" : ""} ${live?.id === id ? "resizing" : ""}`}
            data-tour-id={it.tourId}
            style={{ flexBasis: `calc(${w}% - 16px)`, maxWidth: `calc(${w}% - 16px)` }}
            onDragOver={(e) => { e.preventDefault(); setOverId(id); }}
            onDrop={() => drop(id)}>
            <div className="board-head"
              draggable
              onDragStart={() => setDragId(id)}
              onDragEnd={() => { setDragId(null); setOverId(null); }}
              onDoubleClick={() => toggle(id)}>
              <span className="drag-handle" title="drag">⠿</span>
              <span className="board-title">{it.title}</span>
              {live?.id === id && <span className="board-w">{Math.round(w)}%</span>}
              <button className="collapse-btn" onClick={() => toggle(id)}
                title={isCollapsed ? "expand" : "collapse"}>
                {isCollapsed ? "▸" : "▾"}
              </button>
            </div>
            <div className="panel-body-wrap"><div className="panel-body">{it.node}</div></div>
            <div className="resize-handle"
              onPointerDown={(e) => onResizeDown(e, id)}
              onPointerMove={onResizeMove}
              onPointerUp={onResizeUp}
              onPointerCancel={onResizeUp}
              title="resize" />
          </div>
        );
      })}
    </div>
  );
}
