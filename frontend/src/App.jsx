import React, { useState, useEffect, useRef } from "react";
import {
  Home,
  Library,
  Music,
  AlertCircle,
  Waves,
  FileText,
  FolderOpen,
  ChevronRight,
  ChevronDown,
  User2,
} from "lucide-react";

import ColorThief from "colorthief";
import IntroScreen from "./components/IntroScreen";
import DocsTab from "./components/docs/DocsTab";


// ------------------------------------------------------------
// ORB ICON
// ------------------------------------------------------------
const SoundOrbIcon = ({ active }) => (
  <div className={`transition-all duration-500 ${active ? "scale-90" : ""}`}>
    <Waves className="w-28 h-28 text-[#6bffcb] drop-shadow-[0_0_25px_rgba(107,255,203,0.8)]" />
  </div>
);


// ------------------------------------------------------------
// MAIN APPLICATION
// ------------------------------------------------------------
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

  // Load dataset from backend
  useEffect(() => {
    if (tab === "dataset") {
      fetch(`${BACKEND}/dataset`)
        .then((r) => r.json())
        .then((d) => {
          if (d.success) {
            setDataset({
              songs: d.songs,
              total_songs: d.total_songs,
              total_artists: d.total_artists,
              total_hashes: d.total_hashes,
            });
          }
        })
        .catch(() => {});
    }
  }, [tab]);


  if (!booted) return <IntroScreen onFinish={() => setBooted(true)} />;


  return (
    <div className="h-screen bg-gradient-to-b from-[#0d0f14] to-[#111923] text-white flex flex-col">

      {/* HEADER */}
      <header className="p-4 flex items-center justify-between border-b border-white/10 backdrop-blur-xl">
        <h1
          onClick={() => setTab("scan")}
          className="text-xl font-bold tracking-wider text-[#6bffcb] cursor-pointer select-none"
        >
          SONAR
        </h1>

        <div className="flex items-center gap-4">
          <button
            onClick={() => setTab("docs")}
            className={`transition-all duration-300 ${
              tab === "docs"
                ? "text-[#6bffcb] scale-110"
                : "text-gray-300 hover:text-[#6bffcb]"
            }`}
          >
            <FileText className="w-6 h-6" />
          </button>

          <a
            href="https://github.com/p1yush-vats"
            target="_blank"
            rel="noreferrer"
            className="transition-all duration-300 text-gray-400 hover:text-[#6bffcb]"
            title="GitHub"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="currentColor"
              viewBox="0 0 24 24"
              className="w-6 h-6"
            >
              <path d="M12 0.5C5.4 0.5 0 5.9 0 12.5c0 5.3 3.4 9.8 8.2 11.4.6.1.8-.3.8-.6v-2c-3.3.7-4-1.6-4-1.6-.5-1.4-1.3-1.8-1.3-1.8-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.7-1.6C6.6 17.5 4 16.5 4 12.1c0-1.3.5-2.3 1.2-3.1-.1-.3-.5-1.5.1-3.2 0 0 1-.3 3.3 1.2 1-.3 2-.4 3-.4s2 .1 3 .4c2.3-1.5 3.3-1.2 3.3-1.2.6 1.7.2 2.9.1 3.2.8.8 1.2 1.8 1.2 3.1 0 4.4-2.7 5.4-5.2 5.7.4.4.8 1.1.8 2.3v3.3c0 .3.2.7.8.6 4.8-1.6 8.2-6.1 8.2-11.4C24 5.9 18.6 0.5 12 0.5z" />
            </svg>
          </a>
        </div>
      </header>


      {/* MAIN CONTENT */}
      <div className="flex-1 overflow-y-auto relative">
        <div className="pb-24">
          {tab === "scan" && (
            <ScanTab
              result={result}
              setResult={setResult}
              history={history}
              setHistory={setHistory}
            />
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

        <div className="fixed bottom-16 left-0 right-0 h-20 bg-gradient-to-t from-[#111923] to-transparent pointer-events-none" />
      </div>


      {/* BOTTOM NAV */}
      <nav className="fixed bottom-0 w-full bg-black/90 border-t border-white/10 backdrop-blur-xl">
        <div className="flex justify-around items-center h-16">
          {[
            { id: "scan", title: "SCAN", icon: <Home /> },
            { id: "dataset", title: "DATASET", icon: <FolderOpen /> },
            { id: "library", title: "LIBRARY", icon: <Library /> },
          ].map((btn) => (
            <button
              key={btn.id}
              onClick={() => setTab(btn.id)}
              className={`flex flex-col items-center text-xs transition-all ${
                tab === btn.id
                  ? "text-[#6bffcb] scale-105"
                  : "text-gray-400 hover:text-[#6bffcb]"
              }`}
            >
              <div className="w-6 h-6 mb-1">{btn.icon}</div>
              {btn.title}
              {tab === btn.id && (
                <div className="mt-1 w-6 h-[2px] bg-[#6bffcb] rounded-full" />
              )}
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}


// ------------------------------------------------------------
// DATASET TAB
// ------------------------------------------------------------
const DatasetTab = ({ dataset, summary }) => {
  const [openArtist, setOpenArtist] = useState(null);

  // Group by artist
  const grouped = dataset.reduce((acc, song) => {
    const artist = song.artist || "Unknown Artist";
    if (!acc[artist]) acc[artist] = [];
    acc[artist].push(song);
    return acc;
  }, {});

  const toggle = (artist) => {
    setOpenArtist(openArtist === artist ? null : artist);
  };

  return (
    <div className="p-6">
      {/* SUMMARY CARDS */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        <SummaryCard label="Artists" value={summary.artists} />
        <SummaryCard label="Songs" value={summary.songs} />
        <SummaryCard label="Hashes" value={summary.hashes.toLocaleString()} />
      </div>

      <h2 className="text-xl font-semibold mb-4 text-[#6bffcb]">Dataset</h2>

      {Object.keys(grouped).length === 0 && (
        <p className="text-gray-500 text-center mt-20">No tracks found.</p>
      )}

      <div className="space-y-6">
        {Object.entries(grouped).map(([artist, songs]) => (
          <div key={artist} className="bg-white/5 rounded-xl border border-white/10 overflow-hidden">

            {/* Artist header */}
            <button
              onClick={() => toggle(artist)}
              className="w-full flex items-center justify-between p-4 hover:bg-white/10 transition-all"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#6bffcb]/10 border border-[#6bffcb]/20 flex items-center justify-center">
                  <User2 className="text-[#6bffcb] w-5 h-5" />
                </div>

                <span className="text-white font-semibold text-lg">{artist}</span>
                <span className="text-gray-400 text-sm">{songs.length} tracks</span>
              </div>

              {openArtist === artist ? (
                <ChevronDown className="text-[#6bffcb]" />
              ) : (
                <ChevronRight className="text-gray-500" />
              )}
            </button>


            {/* Song list */}
            {openArtist === artist && (
              <div className="pb-2">
                {songs.map((song, idx) => {
                  const clean = song.title.replace(/\.(wav|mp3|flac|ogg|webm)$/i, "");
                  return (
                    <div
                      key={idx}
                      className="flex items-center gap-3 px-6 py-2 hover:bg-white/10 transition-all"
                    >
                      <Music className="text-[#6bffcb]/80 w-5 h-5" />
                      <span className="text-white text-sm">{clean}</span>
                    </div>
                  );
                })}
              </div>
            )}

          </div>
        ))}
      </div>
    </div>
  );
};


// ------------------------------------------------------------
// SUMMARY CARD COMPONENT
// ------------------------------------------------------------
const SummaryCard = ({ label, value }) => (
  <div className="p-4 rounded-xl bg-white/5 border border-white/10 text-center shadow-[0_0_20px_rgba(107,255,203,0.12)]">
    <p className="text-sm text-gray-400">{label}</p>
    <p className="text-2xl font-bold text-[#6bffcb] mt-1">{value}</p>
  </div>
);


// ------------------------------------------------------------
// SCAN TAB
// ------------------------------------------------------------
const ScanTab = ({ result, setResult, history, setHistory }) => {
  const [status, setStatus] = useState("idle");
  const [count, setCount] = useState(7);
  const [error, setError] = useState(null);
  const [audioData, setAudioData] = useState([]);

  const audioCtx = useRef(null);
  const analyser = useRef(null);
  const stream = useRef(null);
  const recorder = useRef(null);
  const chunks = useRef([]);
  const raf = useRef(null);
  const timer = useRef(null);

  const BACKEND = import.meta.env.VITE_BACKEND_URL || "http://localhost:8000";

  const start = async () => {
    try {
      setError(null);
      setStatus("listening");
      setCount(7);

      const mic = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.current = mic;

      const ctx = new AudioContext();
      audioCtx.current = ctx;

      const src = ctx.createMediaStreamSource(mic);
      analyser.current = ctx.createAnalyser();
      analyser.current.fftSize = 128;
      src.connect(analyser.current);

      const rec = new MediaRecorder(mic);
      recorder.current = rec;
      chunks.current = [];

      rec.ondataavailable = (e) => e.data.size && chunks.current.push(e.data);
      rec.onstop = () => {
        const blob = new Blob(chunks.current, { type: "audio/webm" });
        send(blob);
      };

      rec.start();

      let secs = 7;
      timer.current = setInterval(() => {
        secs--;
        setCount(secs);
        if (secs <= 0) stop();
      }, 1000);

      draw();
    } catch {
      setError("Mic access denied");
      setStatus("error");
    }
  };

  const stop = () => {
    if (recorder.current?.state === "recording") recorder.current.stop();

    stream.current?.getTracks().forEach((t) => t.stop());
    audioCtx.current?.close();
    cancelAnimationFrame(raf.current);
    clearInterval(timer.current);

    setStatus("processing");
  };

  const send = async (blob) => {
    try {
      const form = new FormData();
      form.append("audio", blob, "clip.webm");

      const r = await fetch(`${BACKEND}/recognize`, {
        method: "POST",
        body: form,
      });

      const data = await r.json();
      if (!data.success) throw Error();

      const match = {
        id: Date.now(),
        title: data.title,
        artist: data.artist,
        album: data.album,
        cover: data.cover,
        preview: data.preview,
        release: data.release,
        spotify_url: data.spotify_url,
        popularity: data.popularity,
        confidence: data.confidence,
        time: "just now",
      };

      setResult(match);
      setHistory((p) => [match, ...p]);
      setStatus("found");
    } catch {
      setError("No match or server offline");
      setStatus("error");
      cancel();
    }
  };

  const cancel = () => {
    stop();
    setStatus("idle");
    setCount(7);
    setAudioData([]);
  };

  const draw = () => {
    const arr = new Uint8Array(analyser.current.frequencyBinCount);
    analyser.current.getByteFrequencyData(arr);
    setAudioData([...arr]);
    raf.current = requestAnimationFrame(draw);
  };

  if (result && status === "found") {
    return (
      <ResultScreen
        result={result}
        onClose={() => {
          setResult(null);
          setStatus("idle");
        }}
      />
    );
  }

  return (
    <div className="relative flex flex-col justify-center items-center h-full pt-20">
      <button
        onClick={
          status === "idle" ? start : status === "listening" ? cancel : null
        }
        className={`relative w-72 h-72 rounded-full bg-white/10 border border-[#6bffcb]/40
          flex items-center justify-center backdrop-blur-xl transition-all shadow-[0_0_40px_rgba(107,255,203,0.4)]
          ${status === "listening" ? "scale-110" : "hover:scale-105"}
        `}
      >
        <SoundOrbIcon active={status === "listening"} />

        {status === "listening" && (
          <span className="absolute bottom-8 text-lg font-medium text-[#6bffcb]/90">
            Listening… {count}s
          </span>
        )}

        {status === "processing" && (
          <span className="text-white/80 animate-pulse">Processing…</span>
        )}

        {status === "error" && (
          <AlertCircle className="text-red-500 w-20 h-20" />
        )}
      </button>

      {error && <p className="mt-4 text-sm text-red-300">{error}</p>}
    </div>
  );
};


// ------------------------------------------------------------
// RESULT SCREEN
// ------------------------------------------------------------
const ResultScreen = ({ result, onClose }) => {
  const audioRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [dominant, setDominant] = useState([107, 255, 203]);

  useEffect(() => {
    if (result.cover) {
      const img = new Image();
      img.crossOrigin = "Anonymous";
      img.src = result.cover;
      img.onload = () => {
        try {
          const ct = new ColorThief();
          const rgb = ct.getColor(img);
          setDominant(rgb);
        } catch {}
      };
    }
  }, [result.cover]);

  const togglePreview = () => {
    if (!result.preview) return;
    const audio = audioRef.current;
    if (audio.paused) {
      audio.play();
      setIsPlaying(true);
    } else {
      audio.pause();
      setIsPlaying(false);
    }
  };

  const bg = `linear-gradient(180deg, rgba(${dominant.join(
    ","
  )},0.4), #0a0d13 90%)`;
  const glow = `rgba(${dominant.join(",")},0.5)`;

  return (
    <div
      className="relative h-screen w-full text-white overflow-hidden"
      style={{ background: bg }}
    >
      {result.cover && (
        <img
          src={result.cover}
          alt={result.title}
          className="absolute inset-0 w-full h-full object-cover opacity-25 blur-3xl"
        />
      )}

      <div className="absolute inset-0 bg-black/60" />

      <div className="relative flex flex-col items-center justify-center h-full z-10 p-6">
        <button
          onClick={onClose}
          className="absolute top-6 left-6 text-[#6bffcb] hover:text-white"
        >
          ← Back
        </button>

        <div
          className="w-56 h-56 rounded-2xl overflow-hidden shadow-2xl"
          style={{ boxShadow: `0 0 60px ${glow}` }}
        >
          <img
            src={result.cover}
            alt={result.title}
            className="w-full h-full object-cover"
          />
        </div>

        <h1 className="text-3xl font-bold mt-6">{result.title}</h1>
        <p className="text-lg text-gray-200 mt-1">{result.artist}</p>

        <div className="mt-2 text-gray-300 text-sm">
          {result.album && (
            <p>
              Album: <span className="text-white">{result.album}</span>
            </p>
          )}
          {result.release && (
            <p>
              Released: <span className="text-white">{result.release}</span>
            </p>
          )}
        </div>

        {result.preview && (
          <div className="mt-10 w-full max-w-xs">
            <button
              onClick={togglePreview}
              className="w-full py-3 rounded-xl font-semibold border border-white/20"
              style={{
                backgroundColor: isPlaying
                  ? `rgb(${dominant.join(",")})`
                  : "transparent",
              }}
            >
              {isPlaying ? "⏸ Pause Preview" : "🎧 Hear Preview"}
            </button>

            <audio
              ref={audioRef}
              src={result.preview}
              onEnded={() => setIsPlaying(false)}
            />
          </div>
        )}

        {result.spotify_url && (
          <a
            href={result.spotify_url}
            target="_blank"
            rel="noreferrer"
            className="mt-4 rounded-xl px-6 py-3 bg-[#6bffcb] text-black font-semibold"
          >
            Open in Spotify
          </a>
        )}
      </div>
    </div>
  );
};


// ------------------------------------------------------------
// LIBRARY TAB
// ------------------------------------------------------------
const LibraryTab = ({ history }) => (
  <div className="p-6">
    <h2 className="text-xl font-semibold mb-6 text-[#6bffcb]">History</h2>

    {history.length === 0 && (
      <p className="text-gray-500 text-center mt-20">
        No songs identified yet.
      </p>
    )}

    {history.map((item) => (
      <div
        key={item.id}
        className="flex items-center justify-between mb-4 border-b border-white/10 pb-3"
      >
        <div>
          <p className="font-semibold">{item.title}</p>
          <p className="text-sm text-gray-400">{item.artist}</p>
        </div>
        <span className="text-xs text-[#6bffcb]">
          {Math.round(item.confidence * 100)}%
        </span>
      </div>
    ))}
  </div>
);
