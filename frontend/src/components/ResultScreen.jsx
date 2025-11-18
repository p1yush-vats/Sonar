import React, { useRef, useState, useEffect } from "react";
import ColorThief from "colorthief";

export default function ResultScreen({ result, onClose }) {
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
