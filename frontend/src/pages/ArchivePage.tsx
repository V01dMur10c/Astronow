import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { api, type ArchiveSummary } from "../api/client";
import { useChartStore } from "../stores/chartStore";
import { formatIsoShort } from "../utils/format";

export function ArchivePage({ gotoChart }: { gotoChart: () => void }) {
  const { t } = useTranslation();
  const [items, setItems] = useState<ArchiveSummary[]>([]);
  const [q, setQ] = useState("");
  const loadArchive = useChartStore((s) => s.loadArchive);

  const refresh = () => void api.listArchives().then(setItems).catch(() => setItems([]));
  useEffect(refresh, []);

  const open = async (id: string) => {
    await loadArchive(id);
    gotoChart();
  };

  const remove = async (id: string) => {
    if (!window.confirm(t("archive.confirmDelete"))) return;
    await api.deleteArchive(id);
    refresh();
  };

  return (
    <div className="panel" data-tour-id="page-archive">
      <h3>{t("archive.title")}</h3>
      <input style={{ width: "100%", marginBottom: 10 }} placeholder={t("archive.search")}
        value={q} onChange={(e) => setQ(e.target.value)} />
      {items.length === 0 && <div className="dim">{t("archive.empty")}</div>}
      {items.filter((a) => {
        const needle = q.trim().toLowerCase();
        if (!needle) return true;
        return [a.title, a.querent_name, a.category, t(`category.${a.category}`)]
          .some((x) => (x || "").toLowerCase().includes(needle));
      }).map((a) => (
        <div key={a.id} className="list-row">
          <div>
            <div>{a.title || a.id.slice(0, 8)}
              {a.category && <span className="badge" style={{ marginLeft: 8 }}>{t(`category.${a.category}`)}</span>}
            </div>
            <div className="dim">{t("archive.savedAt")} {formatIsoShort(a.updated_at)}</div>
          </div>
          <div className="row">
            <button className="ghost" onClick={() => void open(a.id)}>{t("archive.open")}</button>
            <button className="ghost" onClick={() => void remove(a.id)}>{t("archive.delete")}</button>
          </div>
        </div>
      ))}
    </div>
  );
}
