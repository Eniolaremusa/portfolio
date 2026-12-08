"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { useId, useState } from "react";
import { OnarvoLive, type Tab } from "./OnarvoLive";

/**
 * The working redesign, opened on one tab, with the 2022 screen behind a second tab when there is one.
 * Both share one grid cell, so switching never moves the page.
 */
export function LiveFigure({
  label,
  start,
  adding,
  before,
  caption,
}: {
  label: string;
  start: Tab;
  adding?: boolean;
  before?: { src: string; alt: string; width: number; height: number };
  caption?: string;
}) {
  const [showBefore, setShowBefore] = useState(false);
  const reduce = useReducedMotion();
  const id = useId();
  const views = before ? (["Redesign", "2022"] as const) : null;

  return (
    <figure className="ar-fig oc-fig" data-size="wide">
      {views ? (
        <div className="oc-fig-bar">
          <div className="ar-seg" role="tablist" aria-label={`${label}: redesign or original`}>
            {views.map((v, i) => {
              const on = (i === 1) === showBefore;
              return (
                <button
                  key={v}
                  type="button"
                  role="tab"
                  id={`${id}-${i}`}
                  aria-selected={on}
                  aria-controls={`${id}-p${i}`}
                  onClick={() => setShowBefore(i === 1)}
                >
                  {on ? (
                    <motion.span
                      layoutId={`${id}-pill`}
                      className="ar-seg-pill oc-seg-pill"
                      transition={reduce ? { duration: 0 } : { type: "spring", duration: 0.3, bounce: 0.1 }}
                    />
                  ) : null}
                  <span style={{ position: "relative" }}>{v}</span>
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      <div className="oc-fig-stack">
        <div
          id={`${id}-p0`}
          role={views ? "tabpanel" : undefined}
          aria-labelledby={views ? `${id}-0` : undefined}
          className="oc-fig-layer"
          data-on={!showBefore}
          inert={showBefore || undefined}
        >
          <OnarvoLive start={start} adding={adding} label={label} />
        </div>
        {before ? (
          <div
            id={`${id}-p1`}
            role="tabpanel"
            aria-labelledby={`${id}-1`}
            className="oc-fig-layer oc-fig-before"
            data-on={showBefore}
            inert={!showBefore || undefined}
          >
            <Image src={before.src} alt={before.alt} width={before.width} height={before.height} quality={90} sizes="(max-width: 1099px) 92vw, 930px" />
          </div>
        ) : null}
      </div>
      {caption ? <figcaption>{caption}</figcaption> : null}
    </figure>
  );
}
