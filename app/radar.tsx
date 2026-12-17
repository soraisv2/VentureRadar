import { Radio, Flame, Archive, ArrowRightLeft } from "lucide-react";
export const icons = [Radio, Flame, ArrowRightLeft, Archive];
export const channels = [
  "Intent Radar",
  "Pain Radar",
  "Churn Hunter",
  "SaaS Graveyard",
];
export default function RadarArt() {
  return (
    <div className="art" aria-hidden>
      <svg viewBox="0 0 500 500">
        <defs>
          <linearGradient id="scan">
            <stop stopColor="#61ffc0" stopOpacity=".02" />
            <stop offset="1" stopColor="#61ffc0" stopOpacity=".45" />
          </linearGradient>
          <pattern
            id="dots"
            width="13"
            height="13"
            patternUnits="userSpaceOnUse"
          >
            <circle cx="1" cy="1" r=".8" fill="#90fed5" opacity=".32" />
          </pattern>
        </defs>
        <circle cx="250" cy="250" r="240" fill="url(#dots)" />
        {[45, 87, 129, 171, 213, 239].map((r) => (
          <circle
            key={r}
            cx="250"
            cy="250"
            r={r}
            fill="none"
            stroke="#78ffbd"
            opacity=".24"
            strokeDasharray={r === 239 ? "1 6" : ""}
          />
        ))}
        {Array.from({ length: 60 }, (_, i) => (
          <path
            key={i}
            d={i % 5 ? "M250 26v5" : "M250 22v13 M250 39V250"}
            transform={"rotate(" + i * 6 + " 250 250)"}
            stroke="#95ffd5"
            opacity=".23"
          />
        ))}
        <g className="sweep">
          <path d="M250 250L180 49A213 213 0 0 1 416 117Z" fill="url(#scan)" />
          <path d="M250 250L416 117" stroke="#8affcc" strokeWidth="2" />
        </g>
        {[
          [250, 250],
          [112, 194],
          [183, 345],
          [350, 163],
          [393, 303],
          [231, 64],
          [295, 362],
          [81, 285],
        ].map(([x, y]) => (
          <g key={x}>
            <circle cx={x} cy={y} r="12" fill="#63ffbc" opacity=".17" />
            <circle cx={x} cy={y} r="4" fill="#92ffdc" />
          </g>
        ))}
      </svg>
      {["Payment intent", "User friction", "Switching risk"].map((t, i) => {
        const I = icons[i];
        return (
          <span key={t} className={"float f" + i}>
            <I size={16} />
            {t}
          </span>
        );
      })}
    </div>
  );
}
