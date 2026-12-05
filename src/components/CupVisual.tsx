"use client";

import { useId } from "react";
import type { Layer, Texture, Vessel } from "@/lib/drinks/catalog";

type VesselShape = {
  interior: string;
  outline: string;
  top: number;
  bottom: number;
  extras?: React.ReactNode;
  wall: string;
  transparent: boolean;
};

const VESSELS: Record<Vessel, VesselShape> = {
  glass: {
    interior: "M52 28 L148 28 L141 214 L59 214 Z",
    outline: "M45 21 L155 21 L147 222 L53 222 Z",
    top: 28,
    bottom: 214,
    wall: "#cfe3ea",
    transparent: true,
  },
  small_glass: {
    interior: "M62 98 L138 98 L133 214 L67 214 Z",
    outline: "M55 91 L145 91 L139 222 L61 222 Z",
    top: 98,
    bottom: 214,
    wall: "#cfe3ea",
    transparent: true,
  },
  cup: {
    interior: "M34 92 L166 92 C166 160 140 196 100 196 C60 196 34 160 34 92 Z",
    outline: "M27 85 L173 85 C173 166 144 204 100 204 C56 204 27 166 27 85 Z",
    top: 92,
    bottom: 196,
    wall: "#f4efe8",
    transparent: false,
    extras: (
      <>
        <ellipse cx="100" cy="214" rx="88" ry="10" fill="#efe8de" stroke="#cbbca8" strokeWidth="2" />
        <path d="M170 108 C200 106 200 160 158 164" fill="none" stroke="#cbbca8" strokeWidth="11" strokeLinecap="round" />
        <path d="M170 108 C200 106 200 160 158 164" fill="none" stroke="#f4efe8" strokeWidth="6" strokeLinecap="round" />
      </>
    ),
  },
  mug: {
    interior: "M46 50 L144 50 L144 204 Q144 214 134 214 L56 214 Q46 214 46 204 Z",
    outline: "M38 42 L152 42 L152 208 Q152 222 138 222 L52 222 Q38 222 38 208 Z",
    top: 50,
    bottom: 214,
    wall: "#e7ddd0",
    transparent: false,
    extras: (
      <>
        <path d="M152 78 C190 78 190 164 152 164" fill="none" stroke="#b9a891" strokeWidth="15" strokeLinecap="round" />
        <path d="M152 78 C190 78 190 164 152 164" fill="none" stroke="#e7ddd0" strokeWidth="9" strokeLinecap="round" />
      </>
    ),
  },
};

const TEXTURE_PATTERN: Partial<Record<Texture, string>> = {
  foam: "foam",
  ice: "ice",
  powder: "powder",
  drizzle: "drizzle",
  cream: "cream",
};

export function CupVisual({
  vessel,
  layers,
  className,
  title,
}: {
  vessel: Vessel;
  layers: Layer[];
  className?: string;
  title?: string;
}) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const shape = VESSELS[vessel] ?? VESSELS.glass;
  const total = layers.reduce((s, l) => s + l.grams, 0);
  const fillTop = shape.top + (shape.bottom - shape.top) * 0.08;
  const fillHeight = shape.bottom - fillTop;

  const rects: { layer: Layer; y: number; h: number }[] = [];
  for (const layer of layers) {
    const h = total > 0 ? (layer.grams / total) * fillHeight : 0;
    const below = rects.length ? rects[rects.length - 1].y : shape.bottom;
    rects.push({ layer, y: below - h, h });
  }

  const label =
    title ??
    (total > 0
      ? `Drink layers from bottom to top: ${layers.map((l) => `${l.label} ${Math.round((l.grams / total) * 100)}%`).join(", ")}`
      : "Empty vessel");

  return (
    <svg viewBox="0 0 200 240" className={className} role="img" aria-label={label}>
      <defs>
        <clipPath id={`${uid}-clip`}>
          <path d={shape.interior} />
        </clipPath>
        <pattern id={`${uid}-foam`} width="12" height="10" patternUnits="userSpaceOnUse">
          <circle cx="3" cy="3" r="2" fill="none" stroke="rgba(160,130,100,0.35)" strokeWidth="0.8" />
          <circle cx="9" cy="7" r="1.4" fill="none" stroke="rgba(160,130,100,0.3)" strokeWidth="0.7" />
        </pattern>
        <pattern id={`${uid}-ice`} width="34" height="30" patternUnits="userSpaceOnUse">
          <rect x="4" y="4" width="16" height="14" rx="3" fill="rgba(255,255,255,0.55)" stroke="rgba(120,170,190,0.6)" strokeWidth="1" transform="rotate(-12 12 11)" />
          <rect x="20" y="15" width="12" height="11" rx="3" fill="rgba(255,255,255,0.45)" stroke="rgba(120,170,190,0.5)" strokeWidth="1" transform="rotate(15 26 20)" />
        </pattern>
        <pattern id={`${uid}-powder`} width="6" height="5" patternUnits="userSpaceOnUse">
          <circle cx="1.5" cy="1.5" r="0.8" fill="rgba(255,255,255,0.35)" />
          <circle cx="4.5" cy="3.5" r="0.7" fill="rgba(0,0,0,0.3)" />
        </pattern>
        <pattern id={`${uid}-drizzle`} width="24" height="8" patternUnits="userSpaceOnUse">
          <path d="M0 4 Q6 0 12 4 T24 4" fill="none" stroke="rgba(255,240,210,0.6)" strokeWidth="1.4" />
        </pattern>
        <pattern id={`${uid}-cream`} width="16" height="12" patternUnits="userSpaceOnUse">
          <path d="M2 9 Q8 1 14 9" fill="none" stroke="rgba(200,180,150,0.4)" strokeWidth="1" />
        </pattern>
        <linearGradient id={`${uid}-shade`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="rgba(0,0,0,0.12)" />
          <stop offset="0.35" stopColor="rgba(255,255,255,0.08)" />
          <stop offset="1" stopColor="rgba(0,0,0,0.18)" />
        </linearGradient>
        <linearGradient id={`${uid}-syrup`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="rgba(255,255,255,0.25)" />
          <stop offset="1" stopColor="rgba(0,0,0,0.25)" />
        </linearGradient>
      </defs>

      {shape.extras}
      <path d={shape.outline} fill={shape.wall} stroke={shape.transparent ? "#9fc0cc" : "#b9a891"} strokeWidth="2" />
      <path d={shape.interior} fill={shape.transparent ? "#f6fbfd" : "#fbf8f3"} />

      <g clipPath={`url(#${uid}-clip)`}>
        {rects.map(({ layer, y, h }) => {
          const pattern = TEXTURE_PATTERN[layer.texture];
          return (
            <g key={layer.id}>
              <rect x="0" y={y} width="200" height={h + 0.4} fill={layer.color}>
                <title>{`${layer.label}: ${layer.grams} g`}</title>
              </rect>
              {pattern && <rect x="0" y={y} width="200" height={h} fill={`url(#${uid}-${pattern})`} pointerEvents="none" />}
              {layer.texture === "syrup" && <rect x="0" y={y} width="200" height={h} fill={`url(#${uid}-syrup)`} pointerEvents="none" />}
              {layer.texture === "crema" && h > 2 && (
                <rect x="0" y={y} width="200" height={Math.min(4, h * 0.25)} fill="#b9814a" opacity="0.8" pointerEvents="none" />
              )}
            </g>
          );
        })}
        <rect x="0" y="0" width="200" height="240" fill={`url(#${uid}-shade)`} pointerEvents="none" />
      </g>

      {shape.transparent && (
        <path d={`M${vessel === "glass" ? 60 : 70} ${shape.top + 12} L${vessel === "glass" ? 65 : 74} ${shape.bottom - 16}`} stroke="rgba(255,255,255,0.75)" strokeWidth="4" strokeLinecap="round" />
      )}
      {total === 0 && (
        <text x="100" y={(shape.top + shape.bottom) / 2} textAnchor="middle" fontSize="12" fill="#8a7a68">
          Empty
        </text>
      )}
    </svg>
  );
}

export function LayerLegend({ layers }: { layers: Layer[] }) {
  const total = layers.reduce((s, l) => s + l.grams, 0);
  const topFirst = [...layers].reverse();
  return (
    <ul className="space-y-1 text-sm">
      {topFirst.map((l) => (
        <li key={l.id} className="flex items-center gap-2">
          <span className="inline-block h-3 w-3 shrink-0 rounded-sm border border-black/10" style={{ background: l.color }} />
          <span className="flex-1 truncate">{l.label}</span>
          <span className="tabular-nums text-stone-500">
            {l.grams} g · {total > 0 ? ((l.grams / total) * 100).toFixed(1) : "0.0"}%
          </span>
        </li>
      ))}
    </ul>
  );
}
