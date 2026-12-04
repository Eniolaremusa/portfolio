"use client";

import { DialRoot, useDialKitController } from "dialkit";
import "dialkit/styles.css";
import { animate, motion, type AnimationPlaybackControls } from "framer-motion";
import { Dancing_Script, Great_Vibes, Yellowtail } from "next/font/google";
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type Ref } from "react";
import { PAGE_INTRO_HTML_CLASS, PAGE_INTRO_SESSION_KEY, clearPageIntroClass } from "@/lib/pageIntro";

const brush = Yellowtail({ weight: "400", subsets: ["latin"], display: "block" });
const elegant = Great_Vibes({ weight: "400", subsets: ["latin"], display: "block" });
const round = Dancing_Script({ weight: "700", subsets: ["latin"], display: "block" });
const FONTS = { brush, elegant, round } as const;

/*
 * First visit of a session: my name in cursive, as a dotted tracing guide. The cursor becomes a drawing tool and
 * whatever it passes over fills in with ink. Nobody has to: at 80% of the intro the rest finishes itself.
 * Then the sheet slides up and away to show the page.
 *
 * One thing at a time: a shimmer invites while it waits, the ink is the only thing that moves while tracing,
 * the finish is a quiet wipe, and the exit is one slide.
 *
 * While we choose a look, a DialKit panel (development only) switches between three versions and every part
 * of them: the guide, the lettering, the finish, the tool and the colours. Once one is picked, its values get
 * baked in here and the panel goes.
 */
const NAME = "Eniola";
const FONT_SIZE = 200;
/** Total time before the page opens, if nobody traces. */
const DURATION = 4200;
/** At this share of DURATION the name finishes itself. */
const AUTO_AT = 0.8;
/** If someone is mid-stroke at that moment, let them carry on, up to this long in total. */
const HARD_CAP = 6800;
const AUTO_MS = 700;
/** Pause on the finished name before the page opens, so it reads. */
const REST_MS = 360;
/** The exit: one slide up, strong ease in-out, since the whole sheet moves across the screen. */
const SLIDE = { duration: 0.7, ease: [0.77, 0, 0.175, 1] } as const;
/** Painted share of the letters that counts as done. */
const DONE_AT = 0.86;
/** Room around the ink, in drawing units. */
const PAD = 40;
/** Spacing of the guide's dots, in screen pixels. */
const DOT = 6;
const DEV = process.env.NODE_ENV === "development";

type Phase = "off" | "trace" | "auto" | "done" | "leaving";
type Pt = { x: number; y: number };
type Box = { x: number; y: number; w: number; h: number };

const opt = (value: string, label: string) => ({ value, label });
const CONFIG = {
  replay: { type: "action" as const, label: "Replay intro" },
  /** Keep the intro open while tuning, instead of finishing at 80%. */
  hold: false,
  version: {
    type: "select" as const,
    options: [opt("ink", "1. Ink"), opt("calligraphy", "2. Calligraphy"), opt("neon", "3. Neon")],
    default: "ink",
  },
  guide: {
    type: "select" as const,
    options: [opt("grid", "Grid dots"), opt("halftone", "Halftone"), opt("dotted", "Dotted outline"), opt("dashed", "Dashed outline")],
    default: "dashed",
  },
  lettering: {
    type: "select" as const,
    options: [opt("brush", "Brush (Yellowtail)"), opt("elegant", "Elegant (Great Vibes)"), opt("round", "Round (Dancing Script)")],
    default: "brush",
  },
  glow: false,
  finish: {
    type: "select" as const,
    options: [opt("wipe", "Wipe"), opt("letters", "Letter by letter"), opt("dissolve", "Dissolve")],
    default: "wipe",
  },
  tool: {
    _collapsed: false,
    kind: { type: "select" as const, options: [opt("pencil", "Pencil"), opt("brush", "Paintbrush"), opt("dot", "Ink dot")], default: "dot" },
    size: [56, 12, 64, 1] as [number, number, number, number],
    softness: [3, 0, 5, 0.1] as [number, number, number, number],
    drag: [0, 0, 0.9, 0.05] as [number, number, number, number],
    tilt: true,
  },
  colour: {
    _collapsed: false,
    ink: "#ffffff",
    guide: "#262423",
    background: "#070707",
  },
  /** Shimmer text (transitions.dev): a highlight band sweeps the guide until someone starts tracing. */
  shimmer: {
    _collapsed: false,
    on: true,
    highlight: "#ededed",
    duration: [2000, 600, 5000, 100] as [number, number, number, number],
  },
};

type Values = {
  guide: string;
  lettering: string;
  glow: boolean;
  finish: string;
  tool: { kind: string; size: number; softness: number; drag: number; tilt: boolean };
  colour: { ink: string; guide: string; background: string };
};
const VERSIONS: Record<string, Values> = {
  ink: {
    guide: "dashed",
    lettering: "brush",
    glow: false,
    finish: "wipe",
    tool: { kind: "dot", size: 56, softness: 3, drag: 0, tilt: true },
    colour: { ink: "#ffffff", guide: "#262423", background: "#070707" },
  },
  calligraphy: {
    guide: "dotted",
    lettering: "elegant",
    glow: false,
    finish: "letters",
    tool: { kind: "brush", size: 36, softness: 2.6, drag: 0.55, tilt: true },
    colour: { ink: "#efe3c8", guide: "#8f846e", background: "#0b0a08" },
  },
  neon: {
    guide: "halftone",
    lettering: "round",
    glow: true,
    finish: "dissolve",
    tool: { kind: "dot", size: 30, softness: 1.6, drag: 0.7, tilt: false },
    colour: { ink: "#9d8cff", guide: "#4a4290", background: "#06050d" },
  },
};

export function NameIntro() {
  const [phase, setPhase] = useState<Phase>("off");
  const [box, setBox] = useState<Box | null>(null);
  const [touched, setTouched] = useState(false);
  /** Drawing units per screen pixel, so the guide's dots keep one size on every screen. */
  const [unit, setUnit] = useState(1);
  const unitRef = useRef(1);
  unitRef.current = unit;

  const dial = useDialKitController("Name intro", CONFIG, {
    id: "name-intro-v2", // a new id drops values saved under the old defaults
    persist: true,
    onAction: (a) => a === "replay" && restart(),
  });
  const v = dial.values;
  const font = FONTS[v.lettering as keyof typeof FONTS] ?? brush;
  const family = font.style.fontFamily;

  const svgRef = useRef<SVGSVGElement>(null);
  const textRef = useRef<SVGTextElement>(null);
  const strokesRef = useRef<SVGGElement>(null);
  const finishRef = useRef<SVGGElement>(null);
  const toolRef = useRef<HTMLDivElement>(null);

  const phaseRef = useRef<Phase>("off");
  const samples = useRef<{ x: number; y: number; on: boolean }[]>([]);
  const chars = useRef<Box[]>([]);
  const covered = useRef(0);
  const lastPaint = useRef(0);
  const live = useRef(v);
  live.current = v;

  // Pointer target, and the tool tip that follows it (with drag, if set).
  const target = useRef<Pt | null>(null);
  const tip = useRef<Pt | null>(null);
  const tilt = useRef(0);
  const drawing = useRef(false);
  const touch = useRef(false);

  const go = (p: Phase) => {
    phaseRef.current = p;
    setPhase(p);
  };

  // Picking a version sets every control to it; any control can then be changed on its own.
  const lastVersion = useRef(v.version);
  useEffect(() => {
    if (v.version === lastVersion.current) return;
    lastVersion.current = v.version;
    const preset = VERSIONS[v.version];
    if (preset) dial.setValues(preset as Parameters<typeof dial.setValues>[0]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [v.version]);

  // Only when the head script asked for it (home page; first visit, or every load in development).
  useLayoutEffect(() => {
    if (!document.documentElement.classList.contains(PAGE_INTRO_HTML_CLASS)) return;
    document.documentElement.style.overflow = "hidden";
    go("trace");
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, []);

  /** Start again from a clean, dotted name. */
  function restart() {
    strokesRef.current?.replaceChildren();
    finishRef.current?.replaceChildren();
    samples.current.forEach((s) => (s.on = false));
    covered.current = 0;
    target.current = null;
    tip.current = null;
    setTouched(false);
    document.documentElement.classList.add(PAGE_INTRO_HTML_CLASS);
    document.documentElement.style.overflow = "hidden";
    go("off");
    requestAnimationFrame(() => go("trace"));
  }

  // A new lettering means new shapes: measure again from scratch.
  const lastFamily = useRef(family);
  useEffect(() => {
    if (family === lastFamily.current) return;
    lastFamily.current = family;
    setBox(null);
    if (phaseRef.current !== "off") restart();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [family]);

  // Once the font is in, size the drawing to the name and find the points that make up the letters.
  useEffect(() => {
    if (phase !== "trace" || box) return;
    let gone = false;
    document.fonts.load(`${FONT_SIZE}px ${family}`).then(() => {
      const t = textRef.current;
      if (gone || !t) return;
      const b = t.getBBox();
      // Rasterise the name at a quarter scale; every few pixels inside a letter becomes a sample.
      const k = 0.25;
      const c = document.createElement("canvas");
      c.width = Math.ceil(b.width * k) + 4;
      c.height = Math.ceil(b.height * k) + 4;
      const ctx = c.getContext("2d")!;
      ctx.font = `${t.getAttribute("font-weight") ?? "400"} ${FONT_SIZE * k}px ${family}`;
      ctx.textBaseline = "alphabetic";
      ctx.textAlign = "center";
      ctx.fillText(NAME, -b.x * k + 2, -b.y * k + 2);
      const data = ctx.getImageData(0, 0, c.width, c.height).data;
      const out: { x: number; y: number; on: boolean }[] = [];
      for (let y = 0; y < c.height; y += 2)
        for (let x = 0; x < c.width; x += 2)
          if (data[(y * c.width + x) * 4 + 3] > 140) out.push({ x: (x - 2) / k + b.x, y: (y - 2) / k + b.y, on: false });
      samples.current = out;
      chars.current = Array.from({ length: NAME.length }, (_, i) => {
        const r = t.getExtentOfChar(i);
        return { x: r.x, y: r.y, w: r.width, h: r.height };
      });
      // The font's box includes room for accents; frame the drawing on the ink itself.
      if (!out.length) return setBox({ x: b.x, y: b.y, w: b.width, h: b.height });
      const xs = out.map((q) => q.x);
      const ys = out.map((q) => q.y);
      const x0 = Math.min(...xs) - PAD;
      const y0 = Math.min(...ys) - PAD;
      setBox({ x: x0, y: y0, w: Math.max(...xs) - x0 + PAD, h: Math.max(...ys) - y0 + PAD });
    });
    return () => {
      gone = true;
    };
  }, [phase, box, family]);

  useEffect(() => {
    const svg = svgRef.current;
    if (!box || !svg) return;
    const ro = new ResizeObserver(() => svg.clientWidth && setUnit(box.w / svg.clientWidth));
    ro.observe(svg);
    return () => ro.disconnect();
  }, [box, phase]);

  // The tool: each frame its tip moves toward the pointer (all the way, unless it has drag), tilts with its
  // speed if asked, and paints wherever it goes while drawing.
  useEffect(() => {
    if (phase === "off" || phase === "leaving" || !box) return;
    let raf = 0;
    const rest = () => ({ x: box.x + 48, y: box.y + box.h * 0.66 });
    const frame = () => {
      raf = requestAnimationFrame(frame);
      const s = live.current.tool;
      const goal = target.current;
      if (!goal) {
        // Nobody has moved yet: wait at the start of the name. (The finish moves it when it runs.)
        if (!touched && phaseRef.current === "trace") placeAt(rest(), 0);
        return;
      }
      const p = tip.current ?? goal;
      const k = touch.current ? 1 : 1 - s.drag;
      const next = { x: p.x + (goal.x - p.x) * k, y: p.y + (goal.y - p.y) * k };
      const vx = next.x - p.x;
      tilt.current += ((s.tilt ? Math.max(-28, Math.min(28, vx * 1.4)) : 0) - tilt.current) * 0.18;
      tip.current = next;
      placeScreen(next, tilt.current);
      if (drawing.current) paint(next);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, box, touched]);

  // The clock: trace freely, then the name finishes itself.
  useEffect(() => {
    if (!box || phase !== "trace") return;
    const t0 = performance.now();
    const id = window.setInterval(() => {
      if (phaseRef.current !== "trace" || live.current.hold) return;
      const t = performance.now() - t0;
      const busy = performance.now() - lastPaint.current < 400 && covered.current > 0.08;
      if (t >= DURATION * AUTO_AT && (!busy || t >= HARD_CAP)) go("auto");
    }, 80);
    return () => window.clearInterval(id);
  }, [box, phase]);

  // The finish: the rest of the name fills in, in the chosen way. The tool stays where the person left it.
  useEffect(() => {
    if (phase !== "auto" || !box) return;
    const g = finishRef.current!;
    const ms = (covered.current >= DONE_AT ? 380 : AUTO_MS) / 1000;
    let ctl: AnimationPlaybackControls;

    if (v.finish === "letters") {
      // Each letter writes in from its left edge, overlapping the next a little.
      const rects = chars.current.map((c) => {
        const r = svgEl("rect", { x: c.x - 10, y: box.y, width: 0, height: box.h, fill: "url(#rd-intro-wipe)" });
        g.appendChild(r);
        return { r, c };
      });
      const each = 0.42;
      ctl = animate(0, 1, {
        duration: ms * 1.25,
        ease: "linear",
        onUpdate: (t) => {
          rects.forEach(({ r, c }, i) => {
            const start = (i / rects.length) * (1 - each);
            const p = Math.min(1, Math.max(0, (t - start) / each));
            const e = 1 - (1 - p) ** 3;
            r.setAttribute("width", String((c.w + 30) * e));
          });
        },
        onComplete: () => go("done"),
      });
    } else if (v.finish === "dissolve") {
      // Ink blooms in at random spots across what is left, like drops soaking into paper.
      const left = samples.current.filter((s) => !s.on).sort(() => Math.random() - 0.5);
      let placed = 0;
      ctl = animate(0, 1, {
        duration: ms * 1.3,
        ease: [0.4, 0, 0.6, 1],
        onUpdate: (t) => {
          const upto = Math.floor(left.length * t);
          for (; placed < upto; placed++) {
            const s = left[placed];
            g.appendChild(svgEl("circle", { cx: s.x, cy: s.y, r: 13, fill: "#fff" }));
          }
        },
        onComplete: () => go("done"),
      });
    } else {
      const r = svgEl("rect", { x: box.x - 120, y: box.y, width: 0, height: box.h, fill: "url(#rd-intro-wipe)" });
      g.appendChild(r);
      ctl = animate(box.x - 120, box.x + box.w, {
        duration: ms,
        ease: [0.45, 0, 0.25, 1],
        onUpdate: (x) => {
          r.setAttribute("width", String(Math.max(0, x - box.x + 120)));
        },
        onComplete: () => go("done"),
      });
    }
    return () => ctl.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, box]);

  // A short rest on the finished name, then the page opens.
  useEffect(() => {
    if (phase !== "done") return;
    const id = window.setTimeout(() => go("leaving"), REST_MS);
    return () => window.clearTimeout(id);
  }, [phase]);

  // The page underneath becomes visible as the sheet starts to slide.
  useEffect(() => {
    if (phase === "leaving") clearPageIntroClass();
  }, [phase]);

  function finish() {
    try {
      sessionStorage.setItem(PAGE_INTRO_SESSION_KEY, "1");
    } catch {}
    document.documentElement.style.overflow = "";
    go("off");
  }

  function skip() {
    if (phaseRef.current === "trace" || phaseRef.current === "auto") {
      covered.current = 1;
      if (phaseRef.current === "trace") go("auto");
    }
  }

  useEffect(() => {
    if (phase === "off") return;
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t?.closest?.("[data-dialkit], input, textarea, select")) return;
      if (e.key === "Escape" || e.key === "Enter") skip();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase === "off"]);

  function toSvg(p: Pt): Pt | null {
    const m = svgRef.current?.getScreenCTM();
    if (!m) return null;
    const q = new DOMPoint(p.x, p.y).matrixTransform(m.inverse());
    return { x: q.x, y: q.y };
  }

  function placeScreen(p: Pt, deg: number) {
    const el = toolRef.current;
    if (el) el.style.transform = `translate3d(${p.x}px, ${p.y}px, 0) rotate(${deg}deg)`;
  }
  /** Place the tool at a point in the drawing's units. */
  function placeAt(p: Pt, deg: number) {
    const m = svgRef.current?.getScreenCTM();
    if (!m) return;
    const q = new DOMPoint(p.x, p.y).matrixTransform(m);
    placeScreen({ x: q.x, y: q.y }, deg);
  }

  // Painting. Each continuous run of movement is one path in the mask; ink shows only inside the letters.
  const stroke = useRef<{ el: SVGPathElement; pts: Pt[]; at: number } | null>(null);
  function paint(client: Pt) {
    if (phaseRef.current !== "trace" && phaseRef.current !== "auto") return;
    const p = toSvg(client);
    const g = strokesRef.current;
    if (!p || !g) return;
    const now = performance.now();
    let s = stroke.current;
    if (!s || now - s.at > 90) {
      const el = svgEl("path", {}) as SVGPathElement;
      g.appendChild(el);
      s = stroke.current = { el, pts: [p, p], at: now };
    }
    const prev = s.pts[s.pts.length - 1];
    if (Math.hypot(p.x - prev.x, p.y - prev.y) < 2) {
      s.at = now;
      return;
    }
    s.pts.push(p);
    s.at = now;
    s.el.setAttribute("d", smooth(s.pts));
    mark(prev, p);
    lastPaint.current = now;
  }

  /** Mark the samples the brush passed over; enough of them and the name is done. */
  function mark(a: Pt, b: Pt) {
    const list = samples.current;
    if (!list.length) return;
    const r2 = ((live.current.tool.size * unitRef.current) / 2) ** 2;
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const len2 = dx * dx + dy * dy || 1;
    let n = 0;
    for (const s of list) {
      if (!s.on) {
        const t = Math.max(0, Math.min(1, ((s.x - a.x) * dx + (s.y - a.y) * dy) / len2));
        const ex = a.x + t * dx - s.x;
        const ey = a.y + t * dy - s.y;
        if (ex * ex + ey * ey <= r2) s.on = true;
      }
      if (s.on) n++;
    }
    covered.current = n / list.length;
    if (covered.current >= DONE_AT && phaseRef.current === "trace" && !live.current.hold) go("auto");
  }

  const panel = DEV ? <DialRoot position="top-right" theme="dark" /> : null;
  if (phase === "off") return panel;

  const leaving = phase === "leaving";
  const ready = !!box;
  const vb = box ? `${box.x} ${box.y} ${box.w} ${box.h}` : `-450 -${FONT_SIZE} 900 ${FONT_SIZE * 1.4}`;
  const weight = v.lettering === "round" ? 700 : 400;
  const outline = v.guide === "dotted" || v.guide === "dashed";
  const d = DOT * unit;
  /** The guide in a given colour: the visible guide, and the shimmer's highlight copy of it. */
  const guide = (tone: "guide" | "hi", props: Record<string, unknown>, ref?: Ref<SVGTextElement>) =>
    outline
      ? text(
          {
            ...props,
            strokeWidth: (v.guide === "dotted" ? 1.7 : 1.2) * unit,
            strokeLinecap: v.guide === "dotted" ? "round" : "butt",
            strokeDasharray: v.guide === "dotted" ? `0 ${4.5 * unit}` : `${6 * unit} ${4.5 * unit}`,
          },
          { fill: "none", stroke: `var(--ni-${tone})` },
          ref,
        )
      : text(
          { ...props, fill: `url(#rd-intro-${v.guide === "halftone" ? "halftone" : "grid"}-${tone})`, strokeWidth: unit, strokeOpacity: 0.3 },
          { stroke: `var(--ni-${tone})` },
          ref,
        );
  const text = (props: Record<string, unknown>, paint: CSSProperties = {}, ref?: Ref<SVGTextElement>) => (
    <text
      ref={ref}
      x="0"
      y="0"
      textAnchor="middle"
      fontSize={FONT_SIZE}
      fontWeight={weight}
      style={{ fontFamily: family, ...paint }}
      {...props}
    >
      {NAME}
    </text>
  );

  return (
    <>
      <motion.div
        className="rd-intro"
        initial={false}
        animate={{ y: leaving ? "-100%" : "0%" }}
        transition={SLIDE}
        onAnimationComplete={() => {
          if (phaseRef.current === "leaving") finish();
        }}
        data-phase={phase}
        data-touched={touched || undefined}
        data-tool={v.tool.kind}
        style={{
          ...({ "--ni-ink": v.colour.ink, "--ni-guide": v.colour.guide, "--ni-bg": v.colour.background, "--ni-hi": v.shimmer.highlight } as CSSProperties),
        }}
        onPointerMove={(e) => {
          const p = { x: e.clientX, y: e.clientY };
          touch.current = e.pointerType !== "mouse";
          if (e.pointerType === "mouse" || e.buttons) {
            target.current = p;
            drawing.current = true;
            if (!touched) setTouched(true);
          }
        }}
        onPointerDown={(e) => {
          touch.current = e.pointerType !== "mouse";
          const p = { x: e.clientX, y: e.clientY };
          if (touch.current) tip.current = p;
          target.current = p;
          drawing.current = true;
          stroke.current = null;
        }}
        onPointerUp={(e) => {
          if (e.pointerType !== "mouse") drawing.current = false;
        }}
        onPointerLeave={(e) => {
          drawing.current = false;
          if (e.pointerType === "mouse") target.current = null;
        }}
      >
        <div className="rd-intro-stage">
          <svg ref={svgRef} className="rd-intro-name" viewBox={vb} data-ready={ready || undefined} aria-hidden>
            <defs>
              {(["guide", "hi"] as const).map((tone) => (
                <g key={tone}>
                  <pattern id={`rd-intro-grid-${tone}`} width={d} height={d} patternUnits="userSpaceOnUse">
                    <circle cx={d / 2} cy={d / 2} r={0.95 * unit} style={{ fill: `var(--ni-${tone})` }} />
                  </pattern>
                  {/* Staggered rows of larger dots, like a print halftone. */}
                  <pattern id={`rd-intro-halftone-${tone}`} width={d * 1.5} height={d * 1.3} patternUnits="userSpaceOnUse">
                    <circle cx={d * 0.375} cy={d * 0.325} r={1.35 * unit} style={{ fill: `var(--ni-${tone})` }} />
                    <circle cx={d * 1.125} cy={d * 0.975} r={1.35 * unit} style={{ fill: `var(--ni-${tone})` }} />
                  </pattern>
                </g>
              ))}
              {/* Shimmer band, after transitions.dev's Shimmer text: a gradient four times the name's width,
                  clear except for a soft highlight at its middle, slid across once per duration, linear. */}
              {box ? (
                <>
                  <linearGradient
                    id="rd-intro-band-fill"
                    gradientUnits="userSpaceOnUse"
                    x1={box.x - box.w * 1.4}
                    x2={box.x - box.w * 0.6}
                    y1="0"
                    y2="0"
                  >
                    <stop offset="0" stopColor="#000" />
                    <stop offset="0.5" stopColor="#fff" />
                    <stop offset="1" stopColor="#000" />
                    <animateTransform
                      attributeName="gradientTransform"
                      type="translate"
                      from="0 0"
                      to={`${box.w * 3} 0`}
                      dur={`${v.shimmer.duration}ms`}
                      repeatCount="indefinite"
                    />
                  </linearGradient>
                  <mask id="rd-intro-band" maskUnits="userSpaceOnUse" x={box.x} y={box.y} width={box.w} height={box.h}>
                    <rect x={box.x} y={box.y} width={box.w} height={box.h} fill="url(#rd-intro-band-fill)" />
                  </mask>
                </>
              ) : null}
              <linearGradient id="rd-intro-wipe" x1="0" x2="1">
                <stop offset="0" stopColor="#fff" />
                <stop offset="0.82" stopColor="#fff" />
                <stop offset="1" stopColor="#fff" stopOpacity="0" />
              </linearGradient>
              <filter id="rd-intro-soft" filterUnits="userSpaceOnUse" x="-5000" y="-5000" width="10000" height="10000">
                <feGaussianBlur stdDeviation={v.tool.softness} />
              </filter>
              <filter id="rd-intro-glow" filterUnits="userSpaceOnUse" x="-5000" y="-5000" width="10000" height="10000">
                <feGaussianBlur in="SourceGraphic" stdDeviation="9" result="b" />
                <feMerge>
                  <feMergeNode in="b" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
              <mask id="rd-intro-paint" maskUnits="userSpaceOnUse" x="-5000" y="-5000" width="10000" height="10000">
                <g
                  ref={strokesRef}
                  fill="none"
                  stroke="#fff"
                  strokeWidth={v.tool.size * unit}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  filter="url(#rd-intro-soft)"
                />
                <g ref={finishRef} filter={v.finish === "dissolve" ? "url(#rd-intro-soft)" : undefined} />
              </mask>
            </defs>

            {/* The guide, and its shimmer while we wait for someone to pick up the tool. */}
            {guide("guide", { className: "rd-intro-guide" }, textRef)}
            {box && v.shimmer.on ? (
              <g className="rd-intro-shimmer" mask="url(#rd-intro-band)">
                {guide("hi", {})}
              </g>
            ) : null}
            {/* The ink: the same letters, shown only where the mask has been painted. */}
            <g filter={v.glow ? "url(#rd-intro-glow)" : undefined}>
              {text({ className: "rd-intro-ink", mask: "url(#rd-intro-paint)" })}
            </g>
          </svg>

          <p className="rd-intro-hint" aria-hidden>
            <span className="rd-intro-hint-fine">Trace my name</span>
            <span className="rd-intro-hint-touch">Trace my name with your finger</span>
          </p>
        </div>

        <div ref={toolRef} className="rd-intro-tool" aria-hidden>
          {v.tool.kind === "brush" ? <Brush /> : v.tool.kind === "dot" ? <span className="rd-intro-dot" /> : <Pencil />}
        </div>

        <button type="button" className="rd-intro-skip" onClick={skip} tabIndex={leaving ? -1 : 0}>
          Skip
        </button>
      </motion.div>
      {panel}
    </>
  );
}

function svgEl(tag: string, attrs: Record<string, string | number>) {
  const el = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const [k, val] of Object.entries(attrs)) el.setAttribute(k, String(val));
  return el;
}

/** Midpoint quadratic smoothing, so fast strokes stay round instead of turning into polygons. */
function smooth(pts: Pt[]): string {
  let d = `M${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const a = pts[i];
    const b = pts[i + 1];
    d += `Q${a.x.toFixed(1)} ${a.y.toFixed(1)} ${((a.x + b.x) / 2).toFixed(1)} ${((a.y + b.y) / 2).toFixed(1)}`;
  }
  const last = pts[pts.length - 1];
  return `${d}L${last.x.toFixed(1)} ${last.y.toFixed(1)}`;
}

/** A pencil leaning right, its tip at the element's origin (the pointer). Outlined so it reads over ink. */
function Pencil() {
  return (
    <svg width="44" height="44" viewBox="0 0 44 44" fill="none" style={{ display: "block", marginTop: -44 }}>
      <g transform="translate(1.5 42.5) rotate(-45)" stroke="#070707" strokeWidth="1.4" strokeLinejoin="round">
        <path d="M0 0 L10 -5 H49 a3 3 0 0 1 3 3 V2 a3 3 0 0 1 -3 3 H10 Z" fill="#e7e5e1" />
        <path d="M0 0 L10 -5 V5 Z" fill="#d9c3a0" />
        <path d="M0 0 L3.6 -1.8 V1.8 Z" fill="#2a2a2a" stroke="none" />
        <path d="M10 -5 H40 V-1.6 H10 Z" fill="#fff" stroke="none" opacity="0.6" />
        <path d="M40 -5 H44 V5 H40 Z" fill="#a19e98" />
        <path d="M44 -5 H49 a3 3 0 0 1 3 3 V2 a3 3 0 0 1 -3 3 H44 Z" fill="#2c0fca" />
      </g>
    </svg>
  );
}

/** A round paintbrush, bristles loaded with the ink colour, tip at the pointer. */
function Brush() {
  return (
    <svg width="52" height="52" viewBox="0 0 52 52" fill="none" style={{ display: "block", marginTop: -52 }}>
      <g transform="translate(1.5 50.5) rotate(-45)" stroke="#070707" strokeWidth="1.4" strokeLinejoin="round">
        <path d="M0 0 C3 -1 8 -4.5 14 -4.5 V4.5 C8 4.5 3 1 0 0 Z" style={{ fill: "var(--ni-ink)" }} />
        <path d="M14 -4.5 H22 V4.5 H14 Z" fill="#b9b6b0" />
        <path d="M22 -4 L66 -2.4 a2.4 2.4 0 0 1 0 4.8 L22 4 Z" fill="#e7e5e1" />
        <path d="M22 -4 L66 -2.4 V-0.6 L22 -1.4 Z" fill="#fff" stroke="none" opacity="0.6" />
      </g>
    </svg>
  );
}
