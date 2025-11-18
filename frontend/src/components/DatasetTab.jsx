import React, { useState } from "react";
import { Music, User2, ChevronDown, ChevronRight } from "lucide-react";

export default function DatasetTab({ dataset, summary }) {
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
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 mb-8">
        <SummaryCard label="Artists" value={summary.artists} />
        <SummaryCard label="Songs" value={summary.songs} />
        <SummaryCard
          label="Hashes"
          value={summary?.hashes?.toLocaleString?.() ?? "0"}
        />
      </div>

      <h2 className="text-xl font-semibold mb-4 text-[#6bffcb]">Dataset</h2>

      {Object.keys(grouped).length === 0 && (
        <p className="text-gray-500 text-center mt-20">No tracks found.</p>
      )}

      <div className="space-y-6">
        {Object.entries(grouped).map(([artist, songs]) => (
          <div
            key={artist}
            className="bg-white/5 rounded-xl border border-white/10 overflow-hidden"
          >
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
                <span className="text-gray-400 text-sm">
                  {songs.length} tracks
                </span>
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
                  const clean = song.title.replace(
                    /\.(wav|mp3|flac|ogg|webm)$/i,
                    ""
                  );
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
}

const SummaryCard = ({ label, value }) => (
  <div className="p-4 rounded-xl bg-white/5 border border-white/10 text-center shadow-[0_0_20px_rgba(107,255,203,0.12)]">
    <p className="text-sm text-gray-400">{label}</p>
    <p className="text-xl sm:text-2xl font-bold text-[#6bffcb] mt-1">{value}</p>
  </div>
);
