import React, { useState, useRef } from "react";
import { AlertCircle } from "lucide-react";
import SoundOrbIcon from "./SoundOrbIcon";
import ResultScreen from "./ResultScreen";


export default function ScanTab({ result, setResult, history, setHistory }){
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