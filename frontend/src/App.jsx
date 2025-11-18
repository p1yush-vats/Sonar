import React, { useState, useEffect } from "react";

import IntroScreen from "./components/IntroScreen";
import DocsTab from "./components/docs/DocsTab";

import ScanTab from "./components/ScanTab";
import DatasetTab from "./components/DatasetTab";
import LibraryTab from "./components/LibraryTab";

import { Home, Library, FolderOpen, FileText } from "lucide-react";

export default function App() {
  const [booted, setBooted] = useState(false);
  const [tab, setTab] = useState("scan");

  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [dataset, setDataset] = useState({
    songs: [],
    total_songs: 0,
    total_artists: 0,
    total_hashes: 0,
  });

  const BACKEND = import.meta.env.VITE_BACKEND_URL || "http://localhost:8000";

  useEffect(() => {
    if (tab === "dataset") {
      fetch(`${BACKEND}/dataset`)
        .then((r) => r.json())
        .then((d) => d.success && setDataset(d));
    }
  }, [tab]);

  if (!booted) return <IntroScreen onFinish={() => setBooted(true)} />;

  return (
    <div className="h-screen bg-gradient-to-b from-[#0d0f14] to-[#111923] text-white flex flex-col">

      {/* HEADER */}
      <header className="p-4 flex justify-between border-b border-white/10">
        <h1 onClick={() => setTab("scan")} className="text-xl font-bold text-[#6bffcb] cursor-pointer">SONAR</h1>

        <button onClick={() => setTab("docs")} className={tab === "docs" ? "text-[#6bffcb]" : "text-gray-300"}>
          <FileText className="w-6 h-6" />
        </button>
      </header>

      {/* CONTENT */}
      <div className="flex-1 overflow-y-auto pb-24">
        {tab === "scan" && (
          <ScanTab result={result} setResult={setResult} history={history} setHistory={setHistory} />
        )}
        {tab === "library" && <LibraryTab history={history} />}
        {tab === "dataset" && (
          <DatasetTab
            dataset={dataset.songs}
            summary={{
              artists: dataset.total_artists,
              songs: dataset.total_songs,
              hashes: dataset.total_hashes,
            }}
          />
        )}
        {tab === "docs" && <DocsTab />}
      </div>

      {/* NAV */}
      <nav className="fixed bottom-0 w-full bg-black/90 border-t border-white/10">
        <div className="flex justify-around h-16 items-center">
          {[{ id: "scan", icon: <Home /> }, { id: "dataset", icon: <FolderOpen /> }, { id: "library", icon: <Library /> }].map(btn => (
            <button onClick={() => setTab(btn.id)} key={btn.id} className={tab === btn.id ? "text-[#6bffcb]" : "text-gray-400"}>
              {btn.icon}
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}
