import { useState, type ReactNode } from "react";
import { useSettingsStore } from "../stores/settingsStore";

export interface BoardItem {
  id: string;
  title: ReactNode;
  node: ReactNode;
  tourId?: string;
}

/**
 * 可折叠 + 可拖拽重排的信息面板容器。
 * 顺序与折叠状态持久化到 settings.layout[page]，重置在设置页。
 * 两列瀑布流（CSS columns），拖动面板标题即可重排。
 */
export function PanelBoard({ items, page = "chart" }: { items: BoardItem[]; page?: string }) {
  const { settings, saveLayout } = useSettingsStore();
  const layout = settings?.layout?.[page] ?? {};
  const collapsed: Record<string, boolean> = layout.collapsed ?? {};
  const savedOrder: string[] = layout.order ?? [];

  const [dragId, setDragId] = useState<string | null>(null);
  const [overId, setOverId] = useState<string | null>(null);

  const ids = items.map((i) => i.id);
  // 已保存顺序（过滤掉不存在的）在前，新增项追加在后
  const order = [
    ...savedOrder.filter((id) => ids.includes(id)),
    ...ids.filter((id) => !savedOrder.includes(id)),
  ];
  const byId = new Map(items.map((i) => [i.id, i]));

  const persist = (o: string[], c: Record<string, boolean>) =>
    void saveLayout(page, { order: o, collapsed: c });

  const toggle = (id: string) => persist(order, { ...collapsed, [id]: !collapsed[id] });

  const drop = (targetId: string) => {
    if (dragId && dragId !== targetId) {
      const o = order.filter((id) => id !== dragId);
      o.splice(o.indexOf(targetId), 0, dragId);
      persist(o, collapsed);
    }
    setDragId(null);
    setOverId(null);
  };

  return (
    <div className="board">
      {order.map((id) => {
        const it = byId.get(id);
        if (!it) return null;
        const isCollapsed = !!collapsed[id];
        return (
          <div key={id}
            className={`panel board-panel ${isCollapsed ? "collapsed" : ""} ${overId === id ? "drag-over" : ""} ${dragId === id ? "dragging" : ""}`}
            data-tour-id={it.tourId}
            onDragOver={(e) => { e.preventDefault(); setOverId(id); }}
            onDrop={() => drop(id)}>
            <div className="board-head"
              draggable
              onDragStart={() => setDragId(id)}
              onDragEnd={() => { setDragId(null); setOverId(null); }}
              onDoubleClick={() => toggle(id)}>
              <span className="drag-handle" title="drag">⠿</span>
              <span className="board-title">{it.title}</span>
              <button className="collapse-btn" onClick={() => toggle(id)}
                title={isCollapsed ? "expand" : "collapse"}>
                {isCollapsed ? "▸" : "▾"}
              </button>
            </div>
            <div className="panel-body-wrap"><div className="panel-body">{it.node}</div></div>
          </div>
        );
      })}
    </div>
  );
}
