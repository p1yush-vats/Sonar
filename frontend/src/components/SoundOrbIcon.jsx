import { Waves } from "lucide-react";

export default function SoundOrbIcon({ active }) {
  return (
    <div className={`transition-all duration-500 ${active ? "scale-90" : ""}`}>
      <Waves className="w-28 h-28 text-[#6bffcb] drop-shadow-[0_0_25px_rgba(107,255,203,0.8)]" />
    </div>
  );
}
