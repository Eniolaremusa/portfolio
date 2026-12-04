"use client";

import { useDialKitController } from "dialkit";
import { useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import dynamic from "next/dynamic";
import type { VoiceBeamColorVariant } from "voice-glow";

/** voice-glow loads after the page is up, off the first load's critical path; the glow is hover only. */
const VoiceBeam = dynamic(() => import("voice-glow").then((m) => m.VoiceBeam), { ssr: false });
/** voice-glow's LOBE_SPAN: the beam's resting width in px at scale 1. Copied so the module can load later. */
const LOBE_SPAN = 252;

/** VoiceBeam widens by (0.85 + spread × level) of its resting width; this is the spread's floor. */
const BASE_WIDTH = 0.85;

/*
 * Hover state for the profile card: a soft glow (voice-glow's VoiceBeam, driven by the pointer instead of a
 * microphone) lights the card's side nearest the pointer, across that whole side, centred on it. It grows
 * brighter and wider as the pointer nears the side; sides further away stay dark. It fades when the pointer leaves.
 *
 * VoiceBeam draws along an element's bottom edge. Each edge is one beam on a box turned to face it: as is
 * for the bottom, half a turn for the top, a quarter turn either way for the sides (with width and height
 * swapped). Each beam's spread is worked out from its side's length, so a long side is covered as fully
 * as a short one.
 *
 * Tuning lives in the "Profile glow" DialKit panel (development only), with three versions to compare.
 * Fine pointers only: there is no hover on touch screens.
 */

const opt = (value: string, label: string) => ({ value, label });
type Range = [number, number, number, number];
type Edge = "top" | "right" | "bottom" | "left";
const EDGES: Edge[] = ["top", "right", "bottom", "left"];

const CONFIG = {
  version: {
    type: "select" as const,
    options: [opt("whisper", "1. Whisper"), opt("tide", "2. Tide"), opt("aurora", "3. Aurora")],
    default: "tide",
  },
  edges: {
    _collapsed: true,
    top: true,
    right: true,
    bottom: true,
    left: true,
  },
  palette: {
    type: "select" as const,
    options: ["mono", "ice", "ocean", "colorful", "candy", "sunset", "forest", "gold"],
    default: "sunset",
  },
  /** How the pointer drives the glow. */
  proximity: {
    _collapsed: false,
    /** How far from a side the pointer still lights it, as a share of the card's shorter side. */
    reach: [0.42, 0.1, 1, 0.01] as Range,
    level: [0.5, 0.1, 1, 0.01] as Range,
    ripple: [0.3, 0, 1, 0.01] as Range,
    attack: [0.6, 0.05, 2, 0.05] as Range,
    release: [1.3, 0.1, 3, 0.05] as Range,
  },
  /** The glow's own shape and light. */
  shape: {
    _collapsed: false,
    strength: [0.34, 0, 1, 0.01] as Range,
    brightness: [0.75, 0.2, 2, 0.05] as Range,
    saturation: [0.6, 0, 2, 0.05] as Range,
    height: [1.05, 0.2, 3, 0.05] as Range,
    /** How much of its side the glow spans when the pointer is on it: 1 is corner to corner. */
    cover: [0.93, 0.4, 1.5, 0.01] as Range,
    blur: [1.4, 0.3, 3, 0.05] as Range,
    drift: [28, 0, 120, 1] as Range,
    scale: [0.9, 0.4, 2, 0.05] as Range,
  },
};

type Preset = {
  palette: string;
  proximity: { reach: number; level: number; ripple: number; attack: number; release: number };
  shape: { strength: number; brightness: number; saturation: number; height: number; cover: number; blur: number; drift: number; scale: number };
};

const VERSIONS: Record<string, Preset> = {
  // Barely there: a grey light along the side, corner to corner.
  whisper: {
    palette: "mono",
    proximity: { reach: 0.4, level: 0.5, ripple: 0.15, attack: 0.35, release: 0.8 },
    shape: { strength: 0.45, brightness: 0.9, saturation: 0.6, height: 0.8, cover: 1, blur: 1.25, drift: 16, scale: 0.8 },
  },
  // Warm sunset light that swells in slowly and lingers. The chosen default.
  tide: {
    palette: "sunset",
    proximity: { reach: 0.42, level: 0.5, ripple: 0.3, attack: 0.6, release: 1.3 },
    shape: { strength: 0.34, brightness: 0.75, saturation: 0.6, height: 1.05, cover: 0.93, blur: 1.4, drift: 28, scale: 0.9 },
  },
  // The full spectrum, held low: quick to come and go, only right at the side.
  aurora: {
    palette: "colorful",
    proximity: { reach: 0.3, level: 0.65, ripple: 0.4, attack: 0.25, release: 0.6 },
    shape: { strength: 0.5, brightness: 1, saturation: 0.9, height: 1.05, cover: 0.95, blur: 1.2, drift: 40, scale: 0.8 },
  },
};

export function ProfileGlow({ className, children }: { className?: string; children: ReactNode }) {
  const reduce = useReducedMotion();
  const [on, setOn] = useState(false);
  const dial = useDialKitController("Profile glow", CONFIG, { id: "profile-glow-3", persist: true });
  const v = dial.values;

  // Picking a version sets every control to it; any control can then be changed on its own.
  const lastVersion = useRef(v.version);
  useEffect(() => {
    if (v.version === lastVersion.current) return;
    lastVersion.current = v.version;
    const preset = VERSIONS[v.version];
    if (preset) dial.setValues(preset as Parameters<typeof dial.setValues>[0]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [v.version]);

  const root = useRef<HTMLDivElement>(null);
  const live = useRef(v);
  live.current = v;
  // Pointer position in the card (px from its top left), and the card's size.
  const pointer = useRef<{ x: number; y: number } | null>(null);
  const size = useRef({ w: 1, h: 1 });
  const [dims, setDims] = useState({ w: 0, h: 0 });

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      size.current = { w: el.clientWidth, h: el.clientHeight };
      setDims({ w: el.clientWidth, h: el.clientHeight });
      el.style.setProperty("--glow-w", `${el.clientWidth}px`);
      el.style.setProperty("--glow-h", `${el.clientHeight}px`);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  /** How close the pointer is to a side: 1 on it, 0 at `reach` or further. */
  function nearness(edge: Edge) {
    const p = pointer.current;
    if (!p) return 0;
    const { w, h } = size.current;
    const reach = live.current.proximity.reach * Math.min(w, h);
    const dist = edge === "top" ? p.y : edge === "bottom" ? h - p.y : edge === "left" ? p.x : w - p.x;
    const t = Math.max(0, Math.min(1, 1 - dist / reach));
    return t * t * (3 - 2 * t);
  }

  // Each beam samples its level every frame, so nothing re-renders as the pointer moves.
  const levels = useRef<Record<Edge, () => number> | null>(null);
  if (!levels.current) {
    const make = (edge: Edge) => () => {
      const f = live.current.proximity;
      const near = nearness(edge);
      if (near <= 0) return 0;
      const t = performance.now() / 1000;
      const wobble = 0.6 * Math.sin(t * 1.7) + 0.4 * Math.sin(t * 3.1 + 1.3);
      return Math.max(0, Math.min(1, f.level * near * (1 + f.ripple * wobble)));
    };
    levels.current = { top: make("top"), right: make("right"), bottom: make("bottom"), left: make("left") };
  }

  /** The spread that makes a side's glow reach `cover` of its length when the pointer is on that side. */
  function spreadFor(edge: Edge) {
    const len = edge === "top" || edge === "bottom" ? dims.w : dims.h;
    if (!len) return 1;
    const want = (len * v.shape.cover) / (LOBE_SPAN * v.shape.scale);
    return Math.max(0.2, (want - BASE_WIDTH) / v.proximity.level);
  }

  const s = v.shape;
  const shared = {
    active: on,
    colorVariant: v.palette as VoiceBeamColorVariant,
    theme: "dark" as const,
    idle: 0,
    attack: v.proximity.attack,
    release: v.proximity.release,
    strength: s.strength,
    brightness: s.brightness,
    saturation: s.saturation,
    reach: s.height,
    glowSize: s.blur,
    flow: s.drift,
    scale: s.scale,
    "aria-hidden": true,
  };

  const track = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    pointer.current = { x: e.clientX - r.left, y: e.clientY - r.top };
  };

  return (
    <div
      ref={root}
      className={className}
      onPointerEnter={(e) => {
        if (e.pointerType !== "mouse") return;
        track(e);
        setOn(true);
      }}
      onPointerMove={(e) => {
        if (e.pointerType === "mouse") track(e);
      }}
      onPointerLeave={() => setOn(false)}
    >
      {reduce
        ? null
        : EDGES.filter((edge) => v.edges[edge]).map((edge) => (
            <VoiceBeam
              key={edge}
              {...shared}
              level={levels.current![edge]}
              spread={spreadFor(edge)}
              className={`rd-glow rd-glow-${edge}`}
              style={{ "--glow-r": "10px" } as CSSProperties}
            >
              <div className="rd-glow-fill" />
            </VoiceBeam>
          ))}
      {children}
    </div>
  );
}
