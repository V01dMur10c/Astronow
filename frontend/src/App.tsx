import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { TourProvider } from "./components/tour/TourProvider";
import { ArchivePage } from "./pages/ArchivePage";
import { ChartPage } from "./pages/ChartPage";
import { SettingsPage } from "./pages/SettingsPage";
import { useSettingsStore } from "./stores/settingsStore";

type Page = "chart" | "archive" | "settings";

export default function App() {
  const { t } = useTranslation();
  const [page, setPage] = useState<Page>("chart");
  const load = useSettingsStore((s) => s.load);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <TourProvider>
      <div className="app">
        <nav className="sidebar" data-tour-id="sidebar">
          <div className="brand"><span className="star">✶</span> AstroNow</div>
          {(["chart", "archive", "settings"] as Page[]).map((p) => (
            <button key={p} className={`nav-item ${page === p ? "active" : ""}`}
              onClick={() => setPage(p)} data-tour-id={`nav-${p}`}>
              {t(`nav.${p}`)}
            </button>
          ))}
        </nav>
        <main className="main">
          {page === "chart" && <ChartPage />}
          {page === "archive" && <ArchivePage gotoChart={() => setPage("chart")} />}
          {page === "settings" && <SettingsPage />}
        </main>
      </div>
    </TourProvider>
  );
}
