"use client";

import Image from "next/image";
import { animate, motion, useMotionValue, useReducedMotion } from "framer-motion";
import { useId, useLayoutEffect, useRef, useState } from "react";
import type { KeyboardEvent } from "react";

export interface FigureTab {
  label: string;
  src: string;
  alt: string;
  /** One or two lines shown under the image for this tab */
  note: string;
}

/**
 * Several related images behind labelled tabs, so every option is visible up front.
 * All images share one size, so switching never shifts the page.
 */
export function FigureTabs({
  tabs,
  width,
  height,
  plain,
  label,
}: {
  tabs: FigureTab[];
  width: number;
  height: number;
  plain?: boolean;
  /** Accessible name for the tab list */
  label: string;
}) {
  const [index, setIndex] = useState(0);
  const reduce = useReducedMotion();
  const id = useId();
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

  function onKey(e: KeyboardEvent) {
    const last = tabs.length - 1;
    let next = index;
    if (e.key === "ArrowRight") next = index === last ? 0 : index + 1;
    else if (e.key === "ArrowLeft") next = index === 0 ? last : index - 1;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = last;
    else return;
    e.preventDefault();
    setIndex(next);
    refs.current[next]?.focus();
  }

  return (
    <figure className="ar-fig ar-tabs" data-size="wide">
      <div className="ar-seg" role="tablist" aria-label={label} onKeyDown={onKey}>
        <motion.span className="ar-seg-pill" style={{ x, width: w }} aria-hidden />
        {tabs.map((t, i) => (
          <button
            key={t.label}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="tab"
            id={`${id}-tab-${i}`}
            aria-selected={index === i}
            aria-controls={`${id}-panel`}
            tabIndex={index === i ? 0 : -1}
            onClick={() => setIndex(i)}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div id={`${id}-panel`} role="tabpanel" aria-labelledby={`${id}-tab-${index}`}>
        <div
          className="ar-fig-media ar-compare-stack"
          data-plain={plain || undefined}
          style={{ aspectRatio: `${width} / ${height}` }}
        >
          {tabs.map((t, i) => (
            <Image
              key={t.src}
              src={t.src}
              alt={t.alt}
              width={width}
              height={height}
              sizes="(max-width: 1099px) 92vw, 930px"
              data-on={index === i}
              aria-hidden={index !== i}
            />
          ))}
        </div>
        <div className="ar-tabs-notes">
          {tabs.map((t, i) => (
            <figcaption key={t.label} data-on={index === i} aria-hidden={index !== i}>
              {t.note}
            </figcaption>
          ))}
        </div>
      </div>
    </figure>
  );
}
