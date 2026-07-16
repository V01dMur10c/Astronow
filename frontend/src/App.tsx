import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { DEFAULT_TOUR, TourProvider, useTour } from "./components/tour/TourProvider";
import { ArchivePage } from "./pages/ArchivePage";
import { ChartPage } from "./pages/ChartPage";
import { ReferencePage } from "./pages/ReferencePage";
import { SettingsPage } from "./pages/SettingsPage";
import { StudyPage } from "./pages/StudyPage";
import { useSettingsStore } from "./stores/settingsStore";
import { useUiStore } from "./stores/uiStore";

type Page = "chart" | "archive" | "reference" | "study" | "settings";

function Shell() {
  const { t } = useTranslation();
  const [page, setPage] = useState<Page>("chart");
  const { settings, loaded, update } = useSettingsStore();
  const load = useSettingsStore((s) => s.load);
  const tour = useTour();
  const autoStarted = useRef(false);

  const setGotoStudy = useUiStore((s) => s.setGotoStudy);
  useEffect(() => { void load(); }, [load]);
  useEffect(() => { tour.setPageHandler((p) => setPage(p as Page)); }, [tour]);
  useEffect(() => { setGotoStudy(() => setPage("study")); }, [setGotoStudy]);

  // 首次启动自动播放教程（完成/跳过后持久化标记）
  useEffect(() => {
    if (!loaded || !settings || autoStarted.current) return;
    if (!settings.display.tour_done) {
      autoStarted.current = true;
      tour.start(DEFAULT_TOUR);
      void update({ display: { ...settings.display, tour_done: true } });
    }
  }, [loaded, settings, tour, update]);

  return (
    <div className="app">
      <nav className="sidebar" data-tour-id="sidebar">
        <div className="brand"><span className="star">✶</span> AstroNow</div>
        {(["chart", "archive", "reference", "study", "settings"] as Page[]).map((p) => (
          <button key={p} className={`nav-item ${page === p ? "active" : ""}`}
            onClick={() => setPage(p)} data-tour-id={`nav-${p}`}>
            {t(`nav.${p}`)}
          </button>
        ))}
        <button className="nav-item tour-launch" data-tour-id="btn-tour"
          onClick={() => tour.start(DEFAULT_TOUR)}>
          ❓ {t("tour.launch")}
        </button>
      </nav>
      <main className="main">
        {page === "chart" && <ChartPage />}
        {page === "archive" && <ArchivePage gotoChart={() => setPage("chart")} />}
        {page === "reference" && <ReferencePage />}
        {page === "study" && <StudyPage />}
        {page === "settings" && <SettingsPage />}
      </main>
    </div>
  );
}

export default function App() {
  return (
    <TourProvider>
      <Shell />
    </TourProvider>
  );
}
