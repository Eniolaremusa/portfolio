"use client";

/*
 * Drug-form illustrations and the body map, from the Onarvo Care prototype.
 * The gradients live once in <ArtDefs />, so every illustration on the page shares them.
 */

import type { KeyboardEvent, ReactNode } from "react";
import type { Form } from "./data";

/** Shared gradients and filters. Render once per prototype, never inside display: none. */
export function ArtDefs() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden focusable="false">
      <defs>
        <filter id="fa-ground" filterUnits="userSpaceOnUse" x="0" y="0" width="220" height="160">
          <feGaussianBlur stdDeviation="5" />
        </filter>
        <filter id="fa-soft" filterUnits="userSpaceOnUse" x="0" y="0" width="220" height="160">
          <feGaussianBlur stdDeviation="3" />
        </filter>
        <filter id="fa-gloss" filterUnits="userSpaceOnUse" x="0" y="0" width="220" height="160">
          <feGaussianBlur stdDeviation="1.2" />
        </filter>
        {diagonal('fa-coral', ['#F7A892', '#EA7A5E', '#CF5C41'])}
        {diagonal('fa-blue', ['#BCD4ED', '#92B4D8', '#6F93BD'])}
        {diagonal('fa-tan', ['#FAEFE1', '#EFD9BD', '#E0C29C'])}
        {diagonal('fa-tan-inner', ['#F4E2CB', '#E3C6A2', '#D2B088'])}
        {vertical('fa-yellow-v', ['#F8E5A8', '#E9C469', '#C7983C'])}
        {vertical('fa-white-v', ['#FFFFFF', '#F1EEE8', '#CBC6BB'])}
        {vertical('fa-coral-v', ['#F6A690', '#E8785C', '#BC5038'])}
        {cylinder('fa-coral-side', ['#DD6C50', '#EE8A70', '#D5644A', '#B24A33'])}
        {cylinder('fa-coral-cyl', ['#D9694D', '#F6A690', '#E8785C', '#BC5038'])}
        {cylinder('fa-white-cyl', ['#E2DFD8', '#FFFFFF', '#F1EEE9', '#CAC5BB'])}
        {cylinder('fa-amber-cyl', ['#C4872A', '#F2C56D', '#DCA044', '#AE711C'])}
        {cylinder('fa-blue-cyl', ['#7EA2C9', '#BFD6EE', '#94B5D8', '#6A8DB6'])}
        {cylinder('fa-steel-cyl', ['#B9BFC6', '#F6F8F9', '#D3D8DD', '#959CA5'])}
      </defs>
    </svg>
  );
}

export function FormArt({ form, className }: { form: Form | "other"; className?: string }) {
  return (
    <svg viewBox="0 0 220 160" className={className} aria-hidden="true">
      {artwork[form]}
    </svg>
  );
}

function diagonal(id: string, colors: [string, string, string]) {
  return (
    <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor={colors[0]} />
      <stop offset="0.5" stopColor={colors[1]} />
      <stop offset="1" stopColor={colors[2]} />
    </linearGradient>
  )
}

function vertical(id: string, colors: [string, string, string]) {
  return (
    <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor={colors[0]} />
      <stop offset="0.5" stopColor={colors[1]} />
      <stop offset="1" stopColor={colors[2]} />
    </linearGradient>
  )
}

function cylinder(id: string, colors: [string, string, string, string]) {
  return (
    <linearGradient id={id} x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stopColor={colors[0]} />
      <stop offset="0.28" stopColor={colors[1]} />
      <stop offset="0.62" stopColor={colors[2]} />
      <stop offset="1" stopColor={colors[3]} />
    </linearGradient>
  )
}

function Ground({ cx, cy, rx, ry }: { cx: number; cy: number; rx: number; ry: number }) {
  return <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="#1C1F21" opacity="0.16" filter="url(#fa-ground)" />
}

const ridges = (from: number, to: number, step: number, y1: number, y2: number) =>
  Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, index) => {
    const x = from + index * step
    return <path key={x} d={`M${x} ${y1}V${y2}`} stroke="#1C1F21" strokeOpacity="0.08" strokeWidth="1" />
  })

const artwork: Record<Form | "other", ReactNode> = {
  tablet: (
    <>
      <Ground cx={112} cy={122} rx={58} ry={8} />
      <ellipse cx="110" cy="92" rx="62" ry="30" fill="url(#fa-coral-side)" />
      <rect x="48" y="78" width="124" height="14" fill="url(#fa-coral-side)" />
      <ellipse cx="110" cy="78" rx="62" ry="30" fill="url(#fa-coral)" />
      <ellipse cx="110" cy="78" rx="55" ry="25" fill="none" stroke="#FFFFFF" strokeOpacity="0.22" strokeWidth="1.5" />
      <ellipse cx="88" cy="66" rx="30" ry="9" fill="#FFFFFF" opacity="0.38" filter="url(#fa-soft)" />
      <path d="M64 78h92" stroke="#B94E36" strokeOpacity="0.75" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M65 80.2h90" stroke="#FBC3B2" strokeOpacity="0.8" strokeWidth="1" strokeLinecap="round" />
    </>
  ),
  capsule: (
    <>
      <Ground cx={114} cy={128} rx={64} ry={7} />
      <g transform="rotate(-16 110 80)">
        <path d="M108 54h48a26 26 0 0 1 0 52h-48z" fill="url(#fa-white-v)" />
        <path d="M114 52.5H65.5a27.5 27.5 0 0 0 0 55H114z" fill="url(#fa-yellow-v)" />
        <rect x="114" y="54" width="4" height="52" fill="#1C1F21" opacity="0.08" />
        <rect x="56" y="60" width="108" height="7" rx="3.5" fill="#FFFFFF" opacity="0.7" filter="url(#fa-gloss)" />
        <rect x="62" y="96" width="96" height="4" rx="2" fill="#FFFFFF" opacity="0.25" filter="url(#fa-gloss)" />
      </g>
    </>
  ),
  liquid: (
    <>
      <Ground cx={110} cy={144} rx={36} ry={6} />
      <rect x="96" y="32" width="28" height="12" fill="url(#fa-amber-cyl)" />
      <path
        d="M96 42h28c0 8 16 10 16 24v66a10 10 0 0 1-10 10H90a10 10 0 0 1-10-10V66c0-14 16-16 16-24z"
        fill="url(#fa-amber-cyl)"
      />
      <path d="M80 70h60v62a10 10 0 0 1-10 10H90a10 10 0 0 1-10-10z" fill="#8A5210" opacity="0.2" />
      <rect x="80" y="84" width="60" height="38" fill="url(#fa-white-cyl)" />
      <rect x="90" y="93" width="30" height="5" rx="2.5" fill="#92B4D8" />
      <rect x="90" y="104" width="40" height="3" rx="1.5" fill="#D9D5CC" />
      <rect x="90" y="111" width="24" height="3" rx="1.5" fill="#D9D5CC" />
      <rect x="86" y="66" width="5" height="70" rx="2.5" fill="#FFFFFF" opacity="0.4" filter="url(#fa-gloss)" />
      <rect x="92" y="12" width="36" height="22" rx="4" fill="url(#fa-white-cyl)" />
      {ridges(97, 123, 4, 15, 31)}
    </>
  ),
  cream: (
    <>
      <Ground cx={110} cy={148} rx={30} ry={5} />
      <path d="M78 22h64l-10 84H88z" fill="url(#fa-white-cyl)" />
      <path d="M81.6 52h56.8l-3.1 26H84.7z" fill="url(#fa-blue-cyl)" />
      <rect x="97" y="88" width="26" height="3" rx="1.5" fill="#D9D5CC" />
      <rect x="101" y="95" width="18" height="3" rx="1.5" fill="#D9D5CC" />
      <path d="M90 28h5l2.5 76h-4z" fill="#FFFFFF" opacity="0.7" filter="url(#fa-gloss)" />
      <rect x="76" y="12" width="68" height="12" rx="2" fill="url(#fa-white-cyl)" />
      {ridges(80, 140, 4, 14, 22)}
      <path d="M88 106h44l-4 12H92z" fill="url(#fa-white-cyl)" />
      <path d="M88 106h44l-1 3H89z" fill="#1C1F21" opacity="0.06" />
      <rect x="92" y="118" width="36" height="28" rx="5" fill="url(#fa-coral-cyl)" />
      {ridges(97, 123, 4, 121, 143)}
    </>
  ),
  injection: (
    <>
      <Ground cx={112} cy={140} rx={66} ry={6} />
      <g transform="rotate(-24 110 80)">
        <rect x="24" y="75" width="62" height="10" fill="url(#fa-white-v)" />
        <rect x="18" y="64" width="7" height="32" rx="3.5" fill="url(#fa-white-v)" />
        <rect x="64" y="66" width="88" height="28" rx="4" fill="#EEF4F9" fillOpacity="0.92" stroke="#C4D2DF" />
        <rect x="93" y="68" width="57" height="24" rx="2" fill="#A9C8E6" />
        <rect x="93" y="84" width="57" height="8" rx="2" fill="#6F93BD" opacity="0.35" />
        <rect x="84" y="67" width="9" height="26" rx="2" fill="#5E6B78" />
        <rect x="86" y="68" width="2" height="24" fill="#FFFFFF" opacity="0.25" />
        {[100, 108, 116, 124, 132, 140].map((x, index) => (
          <path
            key={x}
            d={`M${x} 67v${index % 2 === 0 ? 8 : 5}`}
            stroke="#4E6177"
            strokeOpacity="0.65"
            strokeWidth="1"
          />
        ))}
        <rect x="68" y="69.5" width="80" height="4" rx="2" fill="#FFFFFF" opacity="0.75" filter="url(#fa-gloss)" />
        <rect x="58" y="60" width="7" height="40" rx="3.5" fill="url(#fa-white-v)" />
        <rect x="152" y="72" width="8" height="16" fill="#E3EAF0" />
        <path d="M160 73h14l6 4v6l-6 4h-14z" fill="url(#fa-coral-v)" />
        <rect x="180" y="79" width="24" height="2" fill="#A7AEB6" />
        <path d="M204 79l7 1.3-7 0.7z" fill="#8F969E" />
      </g>
    </>
  ),
  inhaler: (
    <>
      <Ground cx={104} cy={146} rx={56} ry={6} />
      <rect x="106" y="12" width="36" height="52" rx="6" fill="url(#fa-steel-cyl)" />
      <rect x="106" y="28" width="36" height="10" fill="url(#fa-coral-cyl)" />
      <path
        d="M100 48h48a6 6 0 0 1 6 6v80a8 8 0 0 1-8 8H62a10 10 0 0 1-10-10v-18a10 10 0 0 1 10-10h32V54a6 6 0 0 1 6-6z"
        fill="url(#fa-blue)"
      />
      <path d="M142 48h6a6 6 0 0 1 6 6v80a8 8 0 0 1-8 8h-4z" fill="#4F759F" opacity="0.22" />
      <path d="M62 136h84" stroke="#4F759F" strokeOpacity="0.25" strokeWidth="4" strokeLinecap="round" />
      <rect x="98" y="46" width="52" height="6" rx="3" fill="#7FA3CA" />
      <rect x="99" y="58" width="6" height="42" rx="3" fill="#FFFFFF" opacity="0.45" filter="url(#fa-gloss)" />
      <rect x="70" y="109" width="26" height="4" rx="2" fill="#FFFFFF" opacity="0.4" filter="url(#fa-gloss)" />
      <rect x="114" y="112" width="20" height="12" rx="3" fill="#EAF1F8" opacity="0.9" />
      <rect x="42" y="100" width="24" height="44" rx="9" fill="url(#fa-white-v)" />
      <rect x="46" y="105" width="4" height="34" rx="2" fill="#FFFFFF" opacity="0.8" filter="url(#fa-gloss)" />
    </>
  ),
  patch: (
    <>
      <Ground cx={112} cy={134} rx={58} ry={7} />
      <rect x="50" y="30" width="120" height="100" rx="22" fill="url(#fa-tan)" />
      <rect x="74" y="54" width="76" height="60" rx="14" fill="#8A6A44" opacity="0.22" filter="url(#fa-soft)" />
      <rect x="72" y="50" width="76" height="60" rx="14" fill="url(#fa-tan-inner)" />
      <rect x="80" y="56" width="44" height="6" rx="3" fill="#FFFFFF" opacity="0.4" filter="url(#fa-gloss)" />
      <path d="M142 130c8-8 18-18 28-28 0 16-10 28-28 28z" fill="#FFFFFF" stroke="#E6DCCB" />
    </>
  ),
  other: (
    <>
      <rect x="70" y="28" width="80" height="104" rx="12" fill="#F7F8F5" stroke="#E3E6E0" />
      <rect x="84" y="52" width="52" height="8" rx="4" fill="#E3E6E0" />
      <rect x="84" y="70" width="40" height="8" rx="4" fill="#E3E6E0" />
    </>
  ),
}


/* ---------- Body map ---------- */

type BodyRegion = { id: string; label: string; view: "front" | "back"; d: string };

const region = (view: 'front' | 'back', key: string, label: string, d: string): BodyRegion => ({
  id: `${view}-${key}`,
  label,
  view,
  d,
})

const head = 'M80 8a20 20 0 1 0 40 0a20 20 0 1 0 -40 0'
/** Trapezoid from under the chin down into the top of the chest. */
const neck = 'M89 28 L111 28 L120 56 L80 56 Z'

const BODY_REGIONS: BodyRegion[] = [
  region('front', 'head', 'Head', head),
  region('front', 'neck', 'Neck', neck),
  region('front', 'chest', 'Chest', 'M78 58c10-4 34-4 44 0 8 3 14 12 16 24 2 12 1 24-2 34-2 6-6 10-14 12H78c-8-2-12-6-14-12-3-10-4-22-2-34 2-12 8-21 16-24Z'),
  region('front', 'abdomen', 'Abdomen', 'M76 128c8-2 40-2 48 0 6 2 10 8 12 16 2 10 1 22-1 32-2 8-6 14-14 16H79c-8-2-12-8-14-16-2-10-3-22-1-32 2-8 6-14 12-16Z'),
  region('front', 'right-upper-arm', 'Right upper arm', 'M54 62c-6 2-12 8-14 16-3 10-4 22-2 34 1 8 4 14 10 16 4 1 8-1 10-5l8-22c3-10 4-22 2-32-1-4-5-7-10-7h-4Z'),
  region('front', 'left-upper-arm', 'Left upper arm', 'M146 62c6 2 12 8 14 16 3 10 4 22 2 34-1 8-4 14-10 16-4 1-8-1-10-5l-8-22c-3-10-4-22-2-32 1-4 5-7 10-7h4Z'),
  region('front', 'right-forearm', 'Right forearm', 'M42 128c-5 2-9 8-10 14-2 12-1 26 2 38 2 8 6 12 12 12 4 0 7-2 9-6l6-18c3-10 4-22 2-32-1-4-5-8-11-8H52Z'),
  region('front', 'left-forearm', 'Left forearm', 'M158 128c5 2 9 8 10 14 2 12 1 26-2 38-2 8-6 12-12 12-4 0-7-2-9-6l-6-18c-3-10-4-22-2-32 1-4 5-8 11-8H148Z'),
  region('front', 'right-thigh', 'Right thigh', 'M78 196c8-2 18 0 22 6 3 4 4 12 4 22 0 14-1 28-3 40-1 6-4 10-10 12-6 1-12-1-16-6-3-4-4-12-4-22 0-16 2-32 4-44 1-4 2-7 3-8Z'),
  region('front', 'left-thigh', 'Left thigh', 'M122 196c-8-2-18 0-22 6-3 4-4 12-4 22 0 14 1 28 3 40 1 6 4 10 10 12 6 1 12-1 16-6 3-4 4-12 4-22 0-16-2-32-4-44-1-4-2-7-3-8Z'),
  region('front', 'right-lower-leg', 'Right lower leg', 'M80 276c6-1 14 0 16 4 2 4 2 12 2 20 0 12-1 22-3 28-1 4-4 6-8 6s-8-2-10-6c-2-6-3-16-3-28 0-8 1-16 3-20 1-2 2-3 3-4Z'),
  region('front', 'left-lower-leg', 'Left lower leg', 'M120 276c-6-1-14 0-16 4-2 4-2 12-2 20 0 12 1 22 3 28 1 4 4 6 8 6s8-2 10-6c2-6 3-16 3-28 0-8-1-16-3-20-1-2-2-3-3-4Z'),
  region('back', 'head', 'Head', head),
  region('back', 'neck', 'Neck', neck),
  region('back', 'upper-back', 'Upper back', 'M78 58c10-4 34-4 44 0 8 3 14 12 16 24 2 12 1 24-2 34-2 6-6 10-14 12H78c-8-2-12-6-14-12-3-10-4-22-2-34 2-12 8-21 16-24Z'),
  region('back', 'lower-back', 'Lower back', 'M76 128c8-2 40-2 48 0 6 2 10 8 12 16 2 10 1 20-1 28-2 6-6 10-12 12H79c-6-2-10-6-12-12-2-8-3-18-1-28 2-8 6-14 12-16Z'),
  region('back', 'left-upper-arm', 'Left upper arm', 'M54 62c-6 2-12 8-14 16-3 10-4 22-2 34 1 8 4 14 10 16 4 1 8-1 10-5l8-22c3-10 4-22 2-32-1-4-5-7-10-7h-4Z'),
  region('back', 'right-upper-arm', 'Right upper arm', 'M146 62c6 2 12 8 14 16 3 10 4 22 2 34-1 8-4 14-10 16-4 1-8-1-10-5l-8-22c-3-10-4-22-2-32 1-4 5-7 10-7h4Z'),
  region('back', 'left-forearm', 'Left forearm', 'M42 128c-5 2-9 8-10 14-2 12-1 26 2 38 2 8 6 12 12 12 4 0 7-2 9-6l6-18c3-10 4-22 2-32-1-4-5-8-11-8H52Z'),
  region('back', 'right-forearm', 'Right forearm', 'M158 128c5 2 9 8 10 14 2 12 1 26-2 38-2 8-6 12-12 12-4 0-7-2-9-6l-6-18c-3-10-4-22-2-32 1-4 5-8 11-8H148Z'),
  region('back', 'left-buttock', 'Left buttock', 'M78 188c8-2 16 0 20 4 2 3 3 8 2 12-1 5-4 9-10 10H80c-6-1-10-4-12-9-2-4-1-10 2-13 2-2 4-3 8-4Z'),
  region('back', 'right-buttock', 'Right buttock', 'M122 188c-8-2-16 0-20 4-2 3-3 8-2 12 1 5 4 9 10 10h10c6-1 10-4 12-9 2-4 1-10-2-13-2-2-4-3-8-4Z'),
  region('back', 'left-thigh', 'Left thigh', 'M78 214c8-2 18 0 22 6 3 4 4 12 4 20 0 12-1 24-3 34-1 5-4 8-9 9-6 1-12-1-16-5-3-4-4-10-4-20 0-14 2-28 4-38 1-3 2-5 2-6Z'),
  region('back', 'right-thigh', 'Right thigh', 'M122 214c-8-2-18 0-22 6-3 4-4 12-4 20 0 12 1 24 3 34 1 5 4 8 9 9 6 1 12-1 16-5 3-4 4-10 4-20 0-14-2-28-4-38-1-3-2-5-2-6Z'),
  region('back', 'left-calf', 'Left calf', 'M80 280c6-1 14 0 16 4 2 4 2 12 2 18 0 12-1 22-3 28-1 4-4 6-8 6s-8-2-10-6c-2-6-3-16-3-28 0-6 1-14 3-18 1-2 2-3 3-4Z'),
  region('back', 'right-calf', 'Right calf', 'M120 280c-6-1-14 0-16 4-2 4-2 12-2 18 0 12 1 22 3 28 1 4 4 6 8 6s8-2 10-6c2-6 3-16 3-28 0-6-1-14-3-18-1-2-2-3-3-4Z'),
]


export const regionLabel = (id: string) => {
  const r = BODY_REGIONS.find((x) => x.id === id);
  return r ? `${r.label}, ${r.view}` : "";
};

/** Soft silhouette with tappable regions. Front: the patient's right is on the viewer's left. */
export function BodyMap({
  view,
  value,
  onChange,
}: {
  view: "front" | "back";
  value: string;
  onChange: (id: string) => void;
}) {
  const regions = BODY_REGIONS.filter((r) => r.view === view);
  const key = (e: KeyboardEvent, id: string) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onChange(id);
    }
  };
  return (
    <svg viewBox="0 -20 200 380" className="oc-bodymap" role="group" aria-label={`Body map, ${view} view`}>
      <defs>
        <linearGradient id="bm-skin" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#E4E6E0" />
          <stop offset="1" stopColor="#D2D5CE" />
        </linearGradient>
        <filter id="bm-soft" x="-8%" y="-4%" width="116%" height="108%">
          <feGaussianBlur stdDeviation="1.2" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <g aria-hidden="true" filter="url(#bm-soft)">
        <path
          d="M62 62c12-10 26-14 38-14s26 4 38 14c10 8 16 22 17 36l3 42c2 22-2 44-8 62l-5 22c-3 10-8 16-16 18H71c-8-2-13-8-16-18l-5-22c-6-18-10-40-8-62l3-42c1-14 7-28 17-36Z"
          fill="url(#bm-skin)"
          opacity="0.92"
        />
        <path
          d="M60 68c-10 4-18 14-20 26-3 16-2 34 2 50 2 10 8 16 16 16 4 0 8-2 10-6l2-6"
          fill="none"
          stroke="#D2D5CE"
          strokeWidth="22"
          strokeLinecap="round"
          opacity="0.55"
        />
        <path
          d="M140 68c10 4 18 14 20 26 3 16 2 34-2 50-2 10-8 16-16 16-4 0-8-2-10-6l-2-6"
          fill="none"
          stroke="#D2D5CE"
          strokeWidth="22"
          strokeLinecap="round"
          opacity="0.55"
        />
        <circle cx="44" cy="198" r="9" fill="#D8DBD4" />
        <circle cx="156" cy="198" r="9" fill="#D8DBD4" />
        <path
          d="M78 210c6-2 14 0 18 6v110c0 8-4 14-10 14s-12-4-12-14V224c0-8 2-12 4-14Z"
          fill="url(#bm-skin)"
          opacity="0.85"
        />
        <path
          d="M122 210c-6-2-14 0-18 6v110c0 8 4 14 10 14s12-4 12-14V224c0-8-2-12-4-14Z"
          fill="url(#bm-skin)"
          opacity="0.85"
        />
        {view === 'front' ? (
          <path d="M86 176c6 4 22 4 28 0 2 10 1 18-2 22H88c-3-4-4-12-2-22Z" fill="#C8CBC3" opacity="0.35" />
        ) : (
          <path d="M86 182c6 2 22 2 28 0 1 8 0 14-2 18H88c-2-4-3-10-2-18Z" fill="#C8CBC3" opacity="0.35" />
        )}
      </g>

      {regions.map((r) => {
        const on = r.id === value;
        return (
          <path
            key={r.id}
            d={r.d}
            role="button"
            tabIndex={0}
            aria-label={r.label}
            aria-pressed={on}
            className="oc-region"
            data-on={on || undefined}
            onClick={() => onChange(r.id)}
            onKeyDown={(e) => key(e, r.id)}
          />
        );
      })}
    </svg>
  );
}

/** Every region, front first, for the site list in the form. */
export const regionsFor = () => BODY_REGIONS;
