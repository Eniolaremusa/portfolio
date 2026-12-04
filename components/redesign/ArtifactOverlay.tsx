"use client";

import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  type AnimationPlaybackControls,
} from "framer-motion";
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import type { Artifact } from "@/data/redesign";

const EASE = [0.23, 1, 0.32, 1] as const;
/** No bounce: the piece glides out of its tile and settles. A spring, so closing mid-open picks up its speed. */
const OPEN = { type: "spring", visualDuration: 0.5, bounce: 0 } as const;
/** Closing is a fixed tween so it unmounts the moment it lands back on the tile. */
const CLOSE = { duration: 0.32, ease: [0.32, 0.72, 0, 1] } as const;
const RADIUS = 12;

/** The bold up-right arrow used for "open the live piece". */
export function OpenArrow() {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden>
      <path
        d="M4.5 11.5 11 5M5.5 4.75h5.75v5.75"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="square"
      />
    </svg>
  );
}

type Geo = {
  dx: number;
  dy: number;
  s: number;
  ix: number;
  iy: number;
  r: number;
};

/**
 * Full-screen view of one playground piece. It grows out of the tile that opened it (same position, same crop)
 * and shrinks back into it on close. The title links to the live piece when there is one.
 * Closes on Escape, the close button or a click on the backdrop; focus goes back to the tile.
 * Mount it only while open. It calls `onClosed` once its exit has finished.
 */
export function ArtifactOverlay({
  item,
  origin,
  onClosed,
}: {
  item: Artifact;
  origin: HTMLElement;
  onClosed: () => void;
}) {
  const reduce = useReducedMotion();
  const dialogRef = useRef<HTMLDivElement>(null);
  const mediaRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const geo = useRef<Geo>({ dx: 0, dy: 0, s: 1, ix: 0, iy: 0, r: RADIUS });
  const progress = useRef(1); // 1 = sitting on the tile, 0 = full screen
  const morph = useRef<AnimationPlaybackControls | null>(null);
  const [closing, setClosing] = useState(false);

  const backdrop = useMotionValue(0);
  const info = useMotionValue(0);
  const mediaFade = useMotionValue(reduce ? 0 : 1);

  /** Place the media between its tile (v = 1) and its full-screen spot (v = 0). */
  function apply(v: number) {
    const el = mediaRef.current;
    if (!el) return;
    progress.current = v;
    const g = geo.current;
    const scale = 1 + v * (g.s - 1);
    const r = RADIUS + v * (g.r / g.s - RADIUS);
    el.style.transform = `translate3d(${v * g.dx}px, ${v * g.dy}px, 0) scale(${scale})`;
    el.style.clipPath = `inset(${v * g.iy}px ${v * g.ix}px round ${r}px)`;
  }

  // Measure where the media ends up, then start it exactly over the tile, before the first paint.
  useLayoutEffect(() => {
    const el = mediaRef.current;
    const tile = origin.querySelector<HTMLElement>(".rd-cell-media") ?? origin;
    if (!el) return;
    if (reduce) {
      apply(0);
      return;
    }
    // Measure the untransformed box (effects can run twice in development).
    el.style.transform = "none";
    el.style.clipPath = "none";
    const f = el.getBoundingClientRect();
    const o = tile.getBoundingClientRect();
    const s = Math.max(o.width / f.width, o.height / f.height); // the tile crops like object-fit: cover
    geo.current = {
      dx: o.left + o.width / 2 - (f.left + f.width / 2),
      dy: o.top + o.height / 2 - (f.top + f.height / 2),
      s,
      ix: (f.width - o.width / s) / 2,
      iy: (f.height - o.height / s) / 2,
      r: parseFloat(getComputedStyle(tile).borderTopLeftRadius) || 8,
    };
    apply(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Open
  useEffect(() => {
    animate(backdrop, 1, { duration: reduce ? 0.2 : 0.32, ease: "easeOut" });
    animate(info, 1, { duration: 0.3, ease: EASE, delay: reduce ? 0 : 0.18 });
    if (reduce) animate(mediaFade, 1, { duration: 0.2, ease: "easeOut" });
    else morph.current = animate(1, 0, { ...OPEN, onUpdate: apply });
    return () => morph.current?.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Pick up where the tile's loop was, so the piece doesn't jump back to its first frame.
  function syncTime() {
    const from = origin.querySelector("video");
    const v = videoRef.current;
    if (from && v && from.currentTime > 0) v.currentTime = from.currentTime;
  }

  function close() {
    if (closing) return;
    setClosing(true);
    animate(info, 0, { duration: 0.12, ease: "easeOut" });
    animate(backdrop, 0, { duration: reduce ? 0.18 : 0.3, ease: "easeOut" });
    if (reduce) {
      animate(mediaFade, 0, { duration: 0.18, ease: "easeOut" }).then(onClosed);
      return;
    }
    morph.current?.stop();
    morph.current = animate(progress.current, 1, {
      ...CLOSE,
      onUpdate: apply,
      onComplete: onClosed,
    });
  }

  // Lock scroll, move focus in, trap Tab, close on Escape; restore it all when unmounted.
  useEffect(() => {
    const root = document.documentElement;
    const prev = root.style.overflow;
    root.style.overflow = "hidden";
    closeRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        close();
        return;
      }
      if (e.key !== "Tab" || !dialogRef.current) return;
      const f =
        dialogRef.current.querySelectorAll<HTMLElement>("a[href], button");
      const first = f[0];
      const last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      root.style.overflow = prev;
      origin.focus({ preventScroll: true });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      ref={dialogRef}
      className="rd-ov"
      role="dialog"
      aria-modal="true"
      aria-labelledby="rd-ov-title"
      data-closing={closing || undefined}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <motion.div
        className="rd-ov-backdrop"
        style={{ opacity: backdrop }}
        aria-hidden
      />

      <motion.button
        ref={closeRef}
        type="button"
        className="rd-ov-close"
        onClick={close}
        aria-label="Close"
        style={{ opacity: info }}
      >
        <svg viewBox="0 0 16 16" fill="none" aria-hidden>
          <path
            d="m4 4 8 8M12 4l-8 8"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      </motion.button>

      <div
        className="rd-ov-stage"
        onClick={(e) => {
          if (e.target === e.currentTarget) close();
        }}
      >
        {/* The fade (reduced motion only) lives on a wrapper: the media's own transform is set by apply(). */}
        <motion.div className="rd-ov-media-wrap" style={{ opacity: mediaFade }}>
          <div
            ref={mediaRef}
            className="rd-ov-media"
            style={{ "--r": item.ratio ?? item.aspect } as CSSProperties}
          >
            {item.video ? (
              <video
                ref={videoRef}
                src={item.video}
                poster={item.poster}
                muted
                loop
                playsInline
                autoPlay={!reduce}
                controls={!!reduce}
                onLoadedMetadata={syncTime}
              />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={item.poster} alt="" />
            )}
          </div>
        </motion.div>

        <motion.div
          className="rd-ov-info"
          style={{ opacity: info }}
          initial={reduce ? false : { y: 6 }}
          animate={{
            y: 0,
            transition: { duration: 0.36, ease: EASE, delay: 0.18 },
          }}
        >
          {item.href ? (
            <a
              id="rd-ov-title"
              className="rd-ov-title"
              href={item.href}
              {...(item.external
                ? { target: "_blank", rel: "noopener noreferrer" }
                : {})}
            >
              {item.title}
              <span className="rd-ov-arrow">
                <OpenArrow />
              </span>
              {item.external ? (
                <span className="sr-only"> (opens in a new tab)</span>
              ) : null}
            </a>
          ) : (
            <p id="rd-ov-title" className="rd-ov-title">
              {item.title}
            </p>
          )}
          <p className="rd-ov-text">{item.description}</p>
        </motion.div>
      </div>
    </div>
  );
}
