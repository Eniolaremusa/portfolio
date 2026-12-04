"use client";

import Image from "next/image";
import { animate, motion, useMotionValue, useMotionValueEvent, useReducedMotion, useTransform } from "framer-motion";
import { useRef, type CSSProperties } from "react";

type Side = {
  /** Omit while the screen hasn't been exported; a placeholder naming `file` shows instead. */
  src?: string;
  alt: string;
  file?: string;
};

const EASE = [0.23, 1, 0.32, 1] as const;

/**
 * Before/after wipe. Before sits on the left, after on the right, split at the handle.
 * Drag right to see more of before, left to see more of after. Both screens must share one size and crop.
 * Labels default to Before and After.
 * Dragging follows the pointer directly; a click elsewhere glides to that point. Arrow keys, Home and End work too.
 */
export function BeforeAfter({
  before,
  after,
  ratio = "16 / 10",
  labels = ["Before", "After"],
  fit = "cover",
  device,
  caption,
}: {
  before: Side;
  after: Side;
  ratio?: string;
  /** Left and right labels, for pairs that are two states rather than old and new */
  labels?: [string, string];
  /** cover: screens fill the frame. contain: screens sit inset on the frame, for portrait shots. */
  fit?: "cover" | "contain";
  /** phone: the slider takes the screen's own shape, centred on a 16:10 stage, so the whole drag range is the screen */
  device?: "phone";
  caption?: string;
}) {
  const reduce = useReducedMotion();
  // A phone-shaped slider is only a few hundred pixels wide; don't fetch a full-width image for it.
  const sizes = device === "phone" ? "(max-width: 760px) 60vw, 360px" : "(max-width: 1099px) 92vw, 930px";
  const box = useRef<HTMLDivElement>(null);
  const knob = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  const pos = useMotionValue(50); // percent of the width showing before

  const clip = useTransform(pos, (p) => `inset(0 ${100 - p}% 0 0)`);
  const handleX = useTransform(pos, (p) => `${p}%`);
  const beforeLabel = useTransform(pos, [0, 12], [0, 1]);
  const afterLabel = useTransform(pos, [88, 100], [1, 0]);

  // Keep the slider's value current for assistive tech without re-rendering on every frame.
  useMotionValueEvent(pos, "change", (p) => {
    const el = knob.current;
    if (!el) return;
    const v = Math.round(p);
    el.setAttribute("aria-valuenow", String(v));
    el.setAttribute("aria-valuetext", `${v}% ${labels[0]}, ${100 - v}% ${labels[1]}`);
  });

  function percentAt(clientX: number) {
    const r = box.current!.getBoundingClientRect();
    return Math.min(100, Math.max(0, ((clientX - r.left) / r.width) * 100));
  }

  function moveTo(p: number, glide: boolean) {
    pos.stop();
    if (glide && !reduce) animate(pos, p, { duration: 0.28, ease: EASE });
    else pos.set(p);
  }

  const slider = (
      <div
        ref={box}
        className={device ? "ar-ba" : "ar-fig-media ar-ba"}
        data-fit={fit}
        style={{ "--ba-ratio": ratio } as CSSProperties}
        onPointerDown={(e) => {
          if (e.button !== 0) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          dragging.current = true;
          const p = percentAt(e.clientX);
          moveTo(p, Math.abs(p - pos.get()) > 3);
        }}
        onPointerMove={(e) => {
          if (dragging.current) moveTo(percentAt(e.clientX), false);
        }}
        onPointerUp={() => (dragging.current = false)}
        onPointerCancel={() => (dragging.current = false)}
      >
        <Layer side={after} sizes={sizes} />
        <motion.div className="ar-ba-before" style={{ clipPath: clip }}>
          <Layer side={before} sizes={sizes} />
        </motion.div>

        <motion.span className="ar-ba-tag" data-side="before" style={{ opacity: beforeLabel }} aria-hidden>
          {labels[0]}
        </motion.span>
        <motion.span className="ar-ba-tag" data-side="after" style={{ opacity: afterLabel }} aria-hidden>
          {labels[1]}
        </motion.span>

        <motion.div className="ar-ba-handle" style={{ x: handleX }}>
          <div
            ref={knob}
            className="ar-ba-knob"
            role="slider"
            tabIndex={0}
            aria-label={`Compare ${labels[0]} and ${labels[1]}`}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={50}
            aria-valuetext={`50% ${labels[0]}, 50% ${labels[1]}`}
            onKeyDown={(e) => {
              const step = e.shiftKey ? 20 : 10;
              const keys: Record<string, number> = {
                ArrowLeft: pos.get() - step,
                ArrowRight: pos.get() + step,
                Home: 0,
                End: 100,
              };
              if (!(e.key in keys)) return;
              e.preventDefault();
              const p = Math.min(100, Math.max(0, keys[e.key]));
              moveTo(p, true);
            }}
          >
            <svg viewBox="0 0 16 16" fill="none" aria-hidden>
              <path d="M6 4 2.5 8 6 12M10 4l3.5 4L10 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
        </motion.div>
      </div>
  );

  return (
    <figure className="ar-fig" data-size="wide">
      {device ? (
        <div className="ar-fig-media ar-ba-stage" data-device={device}>
          {slider}
        </div>
      ) : (
        slider
      )}
      {caption ? <figcaption>{caption}</figcaption> : null}
    </figure>
  );
}

function Layer({ side, sizes }: { side: Side; sizes: string }) {
  if (side.src) {
    return (
      <Image
        src={side.src}
        alt={side.alt}
        fill
        draggable={false}
        unoptimized={side.src.endsWith(".svg")}
        sizes={sizes}
        className="ar-ba-img"
      />
    );
  }
  return (
    <div className="ar-ba-empty">
      <p>{side.alt}</p>
      {side.file ? <code>{side.file}</code> : null}
    </div>
  );
}
