"use client";

import Image from "next/image";
import { animate, motion, useMotionValue, useReducedMotion } from "framer-motion";
import { useLayoutEffect, useRef, useState } from "react";

interface State {
  label: string;
  src: string;
  alt: string;
}

/** Two states of the same screen, switched in place. The image area never changes size. */
export function Compare({
  states,
  width,
  height,
  caption,
}: {
  states: [State, State];
  width: number;
  height: number;
  caption?: string;
}) {
  const [index, setIndex] = useState(0);
  const reduce = useReducedMotion();
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const x = useMotionValue(0);
  const w = useMotionValue(0);
  const placed = useRef(false);

  useLayoutEffect(() => {
    const el = refs.current[index];
    if (!el) return;
    if (!placed.current || reduce) {
      x.set(el.offsetLeft);
      w.set(el.offsetWidth);
      placed.current = true;
    } else {
      const t = { duration: 0.28, ease: [0.23, 1, 0.32, 1] as const };
      animate(x, el.offsetLeft, t);
      animate(w, el.offsetWidth, t);
    }
  }, [index, reduce, x, w]);

  return (
    <figure className="ar-fig ar-compare" data-size="wide">
      <div className="ar-seg" role="group" aria-label="Show state">
        <motion.span className="ar-seg-pill" style={{ x, width: w }} aria-hidden />
        {states.map((s, i) => (
          <button
            key={s.label}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            aria-pressed={index === i}
            onClick={() => setIndex(i)}
          >
            {s.label}
          </button>
        ))}
      </div>
      <div className="ar-fig-media ar-compare-stack" style={{ aspectRatio: `${width} / ${height}` }}>
        {states.map((s, i) => (
          <Image
            key={s.src}
            src={s.src}
            alt={s.alt}
            width={width}
            height={height}
            sizes="(max-width: 760px) 92vw, 600px"
            unoptimized={s.src.endsWith(".svg")}
            data-on={index === i}
            aria-hidden={index !== i}
          />
        ))}
      </div>
      {caption ? <figcaption>{caption}</figcaption> : null}
    </figure>
  );
}
