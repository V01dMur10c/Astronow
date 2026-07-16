import { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useUiStore } from "../stores/uiStore";

interface TocItem { title: string; page: number }
interface Status { loaded: boolean; hint?: string; title?: string; pages?: number; toc?: TocItem[] }
interface Hit { page: number; snippet: string }

/** 研读模块：运行时加载用户自备 PDF，章节导航 + 翻页 + 全文搜索。 */
export function StudyPage() {
  const { t } = useTranslation();
  const [st, setSt] = useState<Status | null>(null);
  const [path, setPath] = useState("");
  const [page, setPage] = useState(1);
  const [text, setText] = useState("");
  const [q, setQ] = useState("");
  const [hits, setHits] = useState<Hit[] | null>(null);
  const [err, setErr] = useState("");

  const consumeStudy = useUiStore((s) => s.consumeStudy);
  const studyJump = useUiStore((s) => s.studyJump);

  const refresh = useCallback(() => {
    void fetch("/api/library/status").then((r) => r.json()).then(setSt).catch(() => setSt(null));
  }, []);
  useEffect(refresh, [refresh]);

  // 教科书跳转请求：载入后跳到目标页
  useEffect(() => {
    if (st?.loaded && studyJump !== null) {
      const p = consumeStudy();
      if (p !== null) setPage(Math.min(st.pages ?? 1, Math.max(1, p)));
    }
  }, [st, studyJump, consumeStudy]);

  useEffect(() => {
    if (!st?.loaded) return;
    void fetch(`/api/library/page/${page}`).then((r) => r.json())
      .then((d) => setText(d.text ?? "")).catch(() => setText(""));
  }, [st?.loaded, page]);

  const load = async () => {
    setErr("");
    const r = await fetch("/api/library/load", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ path }),
    });
    if (r.ok) { setSt(await r.json()); setPage(1); }
    else setErr(t("study.loadError"));
  };

  const doSearch = async () => {
    if (!q.trim()) { setHits(null); return; }
    const r = await fetch(`/api/library/search?q=${encodeURIComponent(q)}`);
    setHits(await r.json());
  };

  if (!st) return <div className="panel dim">{t("common.loading")}</div>;

  if (!st.loaded) {
    return (
      <div className="panel" data-tour-id="page-study">
        <h3>{t("study.title")}</h3>
        <p className="dim" style={{ maxWidth: 560, lineHeight: 1.7 }}>{t("study.intro")}</p>
        <div className="row">
          <input style={{ flex: 1, minWidth: 320 }} placeholder={t("study.pathPlaceholder")}
            value={path} onChange={(e) => setPath(e.target.value)} />
          <button className="primary" onClick={() => void load()}>{t("study.load")}</button>
        </div>
        {err && <div className="error-box">{err}</div>}
        <div className="dim" style={{ fontSize: 12, marginTop: 8 }}>
          {t("study.autoHint")}: {st.hint}
        </div>
      </div>
    );
  }

  const total = st.pages ?? 1;
  const currentChapter = [...(st.toc ?? [])].reverse().find((c) => c.page <= page);

  return (
    <div className="study-layout" data-tour-id="page-study">
      <div className="panel study-toc">
        <h3>{t("study.toc")}</h3>
        {(st.toc ?? []).map((c) => (
          <div key={c.page}
            className={`toc-item ${currentChapter?.page === c.page ? "active" : ""}`}
            onClick={() => setPage(c.page)}>
            <span>{c.title}</span><span className="dim">{c.page}</span>
          </div>
        ))}
      </div>
      <div className="panel study-reader">
        <div className="row" style={{ marginBottom: 10 }}>
          <input style={{ flex: 1 }} placeholder={t("study.search")} value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && void doSearch()} />
          <button className="ghost" onClick={() => void doSearch()}>{t("common.search")}</button>
        </div>
        {hits !== null && (
          <div className="panel" style={{ maxHeight: 180, overflow: "auto", padding: 8 }}>
            {hits.length === 0 && <div className="dim">{t("common.empty")}</div>}
            {hits.map((h, i) => (
              <div key={i} className="list-row" style={{ cursor: "pointer" }}
                onClick={() => { setPage(h.page); setHits(null); }}>
                <span className="dim" style={{ fontSize: 12 }}>p{h.page}</span>
                <span style={{ flex: 1, marginLeft: 10, fontSize: 12.5 }}>…{h.snippet}…</span>
              </div>
            ))}
          </div>
        )}
        <div className="study-text">{text || t("common.empty")}</div>
        <div className="row" style={{ marginTop: 12, justifyContent: "center" }}>
          <button className="ghost" disabled={page <= 1} onClick={() => setPage(page - 1)}>←</button>
          <span className="badge">
            {page} / {total}{currentChapter ? ` · ${currentChapter.title}` : ""}
          </span>
          <button className="ghost" disabled={page >= total} onClick={() => setPage(page + 1)}>→</button>
          <input style={{ width: 70 }} type="number" min={1} max={total} value={page}
            onChange={(e) => setPage(Math.min(total, Math.max(1, +e.target.value || 1)))} />
        </div>
      </div>
    </div>
  );
}
