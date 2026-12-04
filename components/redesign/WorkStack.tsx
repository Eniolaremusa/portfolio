"use client";

import Image from "next/image";
import Link from "next/link";
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  useVelocity,
} from "framer-motion";
import type { AnimationPlaybackControls, MotionValue } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import type { KeyboardEvent, MouseEvent, PointerEvent } from "react";
import { ArrowIcon } from "@/components/redesign/Icons";
import { work, type WorkItem } from "@/data/redesign";

const N = work.length;
/** How far each card beneath sits, and how much smaller it gets. Depth is capped at three. */
const PEEK = 14;
const SHRINK = 0.045;
const SHADE = 0.3;
const follow = { stiffness: 420, damping: 38, mass: 0.5 };
const PREVIEW_W = 272;

/*
 * Flick. A lifted card hinges from a point just below its bottom edge, like a card pushed
 * off a stack by the wrist: the top edge leads and tips away, with a hint of roll.
 * - Anticipation: the tilt eases out over the first half of the lift, so the card visibly
 *   responds well before the step threshold, then holds while translation carries it off.
 * - Follow-through: scroll velocity feeds a lightly underdamped spring (`flick`). It adds
 *   rotation while the card is moving fast and recoils a touch past zero when the gesture
 *   stops, so the rotation comes out of the motion instead of running beside it.
 * - Secondary motion: the card arriving on top rides the same spring, dipping slightly as
 *   the one above leaves and settling back.
 * Kept small on purpose: ~9° of tilt, ~1° of roll, a few pixels of settle.
 */
const TILT = 9.2;
const ROLL = 1.15;
const FLICK_TILT = 5.75;
const SETTLE = 6;
const ORIGIN_LIFT = 1.12;
/** Stack velocity (cards per second) that counts as a full-strength flick. */
const FLICK_V = 3.5;
/** ζ ≈ 0.74: one small recoil, no wobble. */
const flickSpring = { stiffness: 260, damping: 19, mass: 0.6 };

/*
 * Gestures. One gesture moves exactly one card.
 * - A gesture is a run of wheel events with no pause longer than GAP_MS, in one direction.
 *   Trackpad inertia arrives as a smooth, decaying run, so it belongs to the gesture that made it.
 * - Wheel distance is summed per gesture. Past THRESHOLD the card goes; before it, the top card
 *   lifts a little with the input (anticipation) and springs back if the gesture ends short.
 * - Once a card has gone, the rest of that gesture is consumed. Input is only accepted again when
 *   the transition has settled AND a new gesture has begun: either after a pause, or when the input
 *   suddenly grows again while inertia is still decaying (a fresh push).
 * - At either end of the stack a new outward gesture is released to the page.
 */
const GAP_MS = 140;
/** Up to this width the stack sits in the page instead of being pinned (see the matching CSS). */
const FLOW_QUERY = "(max-width: 1023px)";
const THRESHOLD = 46;
/** A sudden rise like this, while the previous gesture's inertia is decaying, is a fresh push. */
const FRESH_PUSH = 2.2;
/** How far the top card lifts while a gesture builds towards the threshold. */
const PREVIEW = 0.12;
/** Touch: distance or speed that commits a swipe. */
const TOUCH_DIST = 56;
const TOUCH_SPEED = 0.4; // px per ms, measured over the last 100ms before release
/** Critically damped, so the arriving card lands and stays. The flick spring adds the recoil. */
/** stiffness ÷ 1.25², damping ÷ 1.25: the same feel, 25% longer, so cards travel 20% slower. */
const stepSpring = { type: "spring", stiffness: 147, damping: 24, mass: 0.85, restDelta: 0.001 } as const;
const backSpring = { type: "spring", stiffness: 420, damping: 36, mass: 0.6 } as const;

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
/** Ease-out over the first half of the lift. */
const anticipate = (lift: number) => {
  const t = clamp(lift / 0.5, 0, 1);
  return 1 - (1 - t) * (1 - t);
};

/**
 * One card. `d` is its distance from the top of the stack:
 * 0 is on top, positive is underneath, negative has been lifted off.
 */
function Card({
  item,
  index,
  progress,
  height,
  flick,
  active,
  onPick,
  onKey,
}: {
  item: WorkItem;
  index: number;
  progress: MotionValue<number>;
  height: MotionValue<number>;
  /** Signed, spring-smoothed stack velocity in [-1, 1]; 0 when the motion is off. */
  flick: MotionValue<number>;
  active: boolean;
  onPick: (i: number) => void;
  onKey: (e: KeyboardEvent) => void;
}) {
  const y = useTransform([progress, height, flick], ([p, h, f]: number[]) => {
    const d = index - p;
    if (d < 0) return d * (h + 48);
    // The card coming up to the top dips with the flick and settles back with it.
    const near = clamp(1 - d, 0, 1);
    return Math.min(d, 3) * PEEK + f * SETTLE * near;
  });
  // How far this card has been lifted off: 0 resting, 1 gone. Fades in over the first few
  // percent so a card that has only just arrived on top never picks up the flick.
  const lifted = (p: number) => clamp(p - index, 0, 1);
  const rotateX = useTransform([progress, flick], ([p, f]: number[]) => {
    const lift = lifted(p);
    if (lift === 0) return 0;
    const engage = clamp(lift / 0.06, 0, 1);
    return clamp(anticipate(lift) * TILT + f * FLICK_TILT * engage, -3, TILT + FLICK_TILT);
  });
  const rotateZ = useTransform([progress, flick], ([p, f]: number[]) => {
    const lift = lifted(p);
    if (lift === 0) return 0;
    return anticipate(lift) * ROLL + f * ROLL * 0.6 * clamp(lift / 0.06, 0, 1);
  });
  // Hinge below the card while it lifts; stacked cards keep scaling from their bottom edge.
  const originY = useTransform(progress, (p) => (p > index ? ORIGIN_LIFT : 1));
  const scale = useTransform(progress, (p) => {
    const d = index - p;
    return d < 0 ? 1 : 1 - Math.min(d, 3) * SHRINK;
  });
  const shade = useTransform(progress, (p) => {
    const d = index - p;
    return d < 0 ? 0 : Math.min(d, 3) * SHADE;
  });

  const onClick = (e: MouseEvent) => {
    // Picking a card from underneath brings it to the top first.
    if (!active) {
      e.preventDefault();
      onPick(index);
    }
  };

  const inner = (
    <>
      <div className="rd-card-visual" data-frame={item.frame}>
        {item.images.length === 0 ? (
          <div className="rd-media rd-media-empty" aria-hidden>
            Preview coming soon
          </div>
        ) : null}
        {item.images.map((img) => (
          <div key={img.src} className="rd-media">
            <Image
              src={img.src}
              alt={img.alt}
              fill
              sizes={item.frame === "phones" ? "240px" : "(max-width: 760px) 92vw, 1100px"}
              priority={index === 0}
            />
          </div>
        ))}
      </div>
      <div className="rd-card-info">
        <h3 className="rd-h3">{item.title}</h3>
        <p className="rd-small">{item.metric}</p>
        <p className="rd-small rd-touch-only">{item.summary}</p>
      </div>
      <motion.span className="rd-card-shade" style={{ opacity: shade }} aria-hidden />
    </>
  );

  const shared = {
    className: "rd-card",
    style: { y, scale, rotateX, rotateZ, originY, zIndex: N - index },
    "data-active": active,
    onClick,
    onKeyDown: onKey,
    onFocus: () => !active && onPick(index),
    "aria-label": `${item.title}. ${item.summary}${item.external ? " Opens Figma in a new tab." : ""}`,
  };

  return item.external ? (
    <motion.a href={item.href} target="_blank" rel="noopener noreferrer" {...shared}>
      {inner}
    </motion.a>
  ) : (
    <MotionLink href={item.href} {...shared}>
      {inner}
    </MotionLink>
  );
}

const MotionLink = motion.create(Link);

export function WorkStack() {
  const sectionRef = useRef<HTMLElement>(null);
  const stackRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const [active, setActive] = useState(0);
  const [hovering, setHovering] = useState(false);

  // `progress` is the stack position in cards (0 = first card on top). Gestures animate it from one
  // whole number to the next; the page scroll is kept on the matching position so leaving the stack,
  // the dock and keyboard scrolling all still work.
  const progress = useMotionValue(0);
  const index = useRef(0);
  const anim = useRef<AnimationPlaybackControls | null>(null);

  // Velocity of the stack feeds the flick: a fast swipe leaves faster and tilts further.
  const velocity = useVelocity(progress);
  const flickTarget = useTransform(velocity, (v) => (reduce ? 0 : clamp(v / FLICK_V, -1, 1)));
  const flickSmooth = useSpring(flickTarget, flickSpring);
  const still = useMotionValue(0);
  const flick = reduce ? still : flickSmooth;

  const height = useMotionValue(600);
  useEffect(() => {
    const el = stackRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => height.set(e.contentRect.height));
    ro.observe(el);
    return () => ro.disconnect();
  }, [height]);

  // The pinned frame's height: the screen on large screens.
  const stageRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const stage = stageRef.current;
    const section = sectionRef.current;
    if (!stage || !section) return;
    const ro = new ResizeObserver(() => section.style.setProperty("--rd-stage-h", `${stage.offsetHeight}px`));
    ro.observe(stage, { box: "border-box" });
    return () => ro.disconnect();
  }, []);

  // Phones and tablets: the stack is not pinned. It sits in the page like any section, so nothing
  // is left blank above or below it while the cards change (pinned on a tall screen, there always was).
  // A gesture that starts on the stack while its card is fully on screen changes cards; any other
  // gesture scrolls the page. The page is never scrolled for the stack.
  const flowRef = useRef(false);
  useEffect(() => {
    const mq = window.matchMedia(FLOW_QUERY);
    const update = () => (flowRef.current = mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  const flow = () => flowRef.current;
  /** The card is fully on screen (with a little give), so a gesture on it can be read as a swipe. */
  function cardInView() {
    const r = stackRef.current?.getBoundingClientRect();
    return !!r && r.top >= -24 && r.bottom <= window.innerHeight + 24;
  }
  const onStack = (target: EventTarget | null) => !!target && !!sectionRef.current?.contains(target as Node);

  /** Page scroll positions where the stack is pinned: one per card. */
  function range() {
    const el = sectionRef.current!;
    const stage = stageRef.current!;
    const pinTop = parseFloat(getComputedStyle(stage).top) || 0;
    const start = el.getBoundingClientRect().top + window.scrollY - pinTop;
    // If the page ends before the last card's spot (short pages on tall screens), fit the steps to it.
    const maxY = document.documentElement.scrollHeight - window.innerHeight;
    const end = Math.min(start + el.offsetHeight - stage.offsetHeight, maxY);
    return { start, step: (end - start) / (N - 1), end };
  }
  const settled = () => Math.abs(progress.get() - index.current) < 0.02;

  /** Move to card i. `speed` (cards per second) lets a hard flick leave faster. */
  function commit(i: number, speed = 0) {
    const target = clamp(i, 0, N - 1);
    index.current = target;
    setActive(target);
    anim.current?.stop();
    if (reduce) {
      progress.set(target);
      return;
    }
    anim.current = animate(progress, target, { ...stepSpring, velocity: speed });
  }
  function springBack() {
    if (reduce || settled()) return;
    anim.current?.stop();
    anim.current = animate(progress, index.current, backSpring);
  }
  /** Keep the page scroll on the current card, so the pinned view never moves. */
  function syncScroll(smooth = false) {
    if (flow()) return;
    const { start, step } = range();
    const top = start + index.current * step;
    if (Math.abs(window.scrollY - top) > 1) window.scrollTo({ top, behavior: smooth && !reduce ? "smooth" : "instant" });
  }

  function goTo(i: number) {
    if (flow()) {
      commit(i, 0);
      if (!cardInView()) {
        const top = (stageRef.current?.getBoundingClientRect().top ?? 0) + window.scrollY - 16;
        window.scrollTo({ top, behavior: reduce ? "instant" : "smooth" });
      }
      return;
    }
    const { start, end } = range();
    const inside = window.scrollY >= start - 2 && window.scrollY <= end + 2;
    commit(i, 0);
    syncScroll(!inside);
  }

  useEffect(() => {
    // stack: in flow mode, whether this gesture belongs to the stack (decided when it starts).
    const g = { acc: 0, last: 0, lastAbs: 0, dir: 0, consumed: false, stack: false };
    let endTimer: ReturnType<typeof setTimeout> | undefined;

    const onWheel = (e: WheelEvent) => {
      if (!sectionRef.current || e.ctrlKey) return; // ctrl+wheel is pinch zoom
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      const dy = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? window.innerHeight : 1);
      if (!dy) return;
      const now = performance.now();
      const abs = Math.abs(dy);
      const dir = Math.sign(dy);
      const pause = now - g.last > GAP_MS;
      const freshPush = settled() && g.consumed && abs > g.lastAbs * FRESH_PUSH && abs > 10;
      if (pause || dir !== g.dir || freshPush) {
        g.acc = 0;
        g.consumed = !settled(); // a gesture that starts mid-transition is spent
        g.stack = flow() && onStack(e.target) && cardInView();
      }
      g.last = now;
      g.lastAbs = abs;
      g.dir = dir;

      if (flow() && !g.stack) return; // in the page, not on the stack: just scroll
      const { start, end } = range();
      const y = window.scrollY;
      const inside = flow() || (y >= start - 1 && y <= end + 1);

      if (!inside) {
        // Arriving: catch the stack on its first (or last) card and absorb the rest of the gesture.
        if (dir > 0 && y < start && y + dy >= start) {
          e.preventDefault();
          window.scrollTo({ top: start, behavior: "instant" });
          commit(0);
          g.consumed = true;
        } else if (dir < 0 && y > end && y + dy <= end) {
          e.preventDefault();
          window.scrollTo({ top: end, behavior: "instant" });
          commit(N - 1);
          g.consumed = true;
        }
        return;
      }

      const i = index.current;
      const atEdge = (dir > 0 && i === N - 1) || (dir < 0 && i === 0);
      if (atEdge && !g.consumed && settled()) return; // a new outward gesture scrolls the page

      e.preventDefault();
      if (g.consumed || atEdge) return;

      g.acc += dy;
      if (Math.abs(g.acc) >= THRESHOLD) {
        g.consumed = true;
        clearTimeout(endTimer);
        // Faster input leaves faster: 1.6 to 5.6 cards per second of initial speed.
        commit(i + dir, dir * clamp(abs / 15, 1.6, 5.6));
        syncScroll();
        return;
      }
      if (!reduce) {
        anim.current?.stop();
        progress.set(i + dir * PREVIEW * (Math.abs(g.acc) / THRESHOLD));
      }
      // If the gesture ends short of the threshold, the card settles back.
      clearTimeout(endTimer);
      endTimer = setTimeout(() => {
        if (!g.consumed) springBack();
      }, GAP_MS + 20);
    };

    // Touch: one swipe is one gesture, decided when the finger lifts.
    // live: the stack was at rest when the swipe began. A swipe that starts mid-transition is spent.
    // on: the swipe started on the stack (used in flow mode).
    const t = { x: 0, y: 0, mode: "" as "" | "stack" | "page" | "x", from: 0, live: false, on: false };
    // Recent finger positions: release speed comes from the last moment, not the whole swipe.
    let samples: { y: number; at: number }[] = [];
    const onTouchStart = (e: TouchEvent) => {
      const p = e.touches[0];
      Object.assign(t, { x: p.clientX, y: p.clientY, mode: "", from: index.current, on: onStack(e.target) });
      samples = [{ y: p.clientY, at: performance.now() }];
    };
    const onTouchMove = (e: TouchEvent) => {
      if (t.mode === "page" || t.mode === "x" || e.touches.length > 1) return;
      const p = e.touches[0];
      const dy = t.y - p.clientY;
      const dx = t.x - p.clientX;
      const now = performance.now();
      samples.push({ y: p.clientY, at: now });
      samples = samples.filter((q) => now - q.at < 100);
      if (!t.mode) {
        if (Math.abs(dy) < 8 && Math.abs(dx) < 8) return;
        if (Math.abs(dx) > Math.abs(dy)) {
          t.mode = "x";
          return;
        }
        const { start, end } = range();
        const inside = flow() ? t.on && cardInView() : window.scrollY >= start - 1 && window.scrollY <= end + 1;
        const dir = Math.sign(dy);
        const atEdge = (dir > 0 && t.from === N - 1) || (dir < 0 && t.from === 0);
        t.live = settled();
        // At an end, a new outward swipe scrolls the page; one made mid-transition is absorbed.
        t.mode = inside && !(atEdge && t.live) ? "stack" : "page";
        if (t.mode === "page") return;
      }
      e.preventDefault();
      if (!t.live || reduce) return;
      // The card follows the finger, with resistance, up to a little past one card.
      const h = height.get() || 600;
      const pull = clamp(dy / (h * 0.9), -1, 1);
      const capped = clamp(t.from + pull, 0, N - 1);
      anim.current?.stop();
      progress.set(capped);
    };
    const onTouchEnd = (e: TouchEvent) => {
      if (t.mode !== "stack" || !t.live) return;
      const p = e.changedTouches[0];
      const dy = t.y - p.clientY;
      const first = samples[0];
      const last = samples[samples.length - 1];
      const speed = first && last && last.at > first.at ? Math.abs(first.y - last.y) / (last.at - first.at) : 0;
      const dir = Math.sign(dy);
      const target = t.from + dir;
      if ((Math.abs(dy) > TOUCH_DIST || (speed > TOUCH_SPEED && Math.abs(dy) > 16)) && target >= 0 && target < N) {
        commit(target, dir * clamp(speed * 3.2, 1.2, 4.8));
        syncScroll();
      } else {
        springBack();
      }
    };

    // Anything else that scrolls the page (scrollbar, keys, the dock) picks the nearest card.
    const onScroll = () => {
      if (flow()) return;
      const { start, step } = range();
      const nearest = clamp(Math.round((window.scrollY - start) / step), 0, N - 1);
      if (nearest !== index.current) commit(nearest);
    };
    // After a native scroll stops inside the stack, line the page up with the card. The view is
    // pinned there, so this is invisible.
    const onScrollEnd = () => {
      if (flow()) return;
      const { start, end } = range();
      if (window.scrollY > start + 1 && window.scrollY < end - 1) syncScroll();
    };

    onScroll();
    progress.set(index.current);
    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    window.addEventListener("touchcancel", springBack, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("scrollend", onScrollEnd);
    return () => {
      clearTimeout(endTimer);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("touchcancel", springBack);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("scrollend", onScrollEnd);
    };
    // The handlers read refs and motion values only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduce]);

  function onKey(e: KeyboardEvent) {
    if (e.key === "ArrowDown" || e.key === "ArrowRight") {
      if (active < N - 1) {
        e.preventDefault();
        goTo(active + 1);
      }
    } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
      if (active > 0) {
        e.preventDefault();
        goTo(active - 1);
      }
    }
  }

  // Cursor preview
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const sx = useSpring(px, follow);
  const sy = useSpring(py, follow);
  function place(cx: number, cy: number, jump: boolean) {
    const flip = cx + 20 + PREVIEW_W > window.innerWidth - 16;
    const nx = flip ? cx - 20 - PREVIEW_W : cx + 20;
    const ny = cy + 20;
    px.set(nx);
    py.set(ny);
    if (jump) {
      sx.jump(nx);
      sy.jump(ny);
    }
  }
  const current = work[active];

  // Scrolling moves the stack out from under a still cursor without firing pointerleave.
  const viewportRef = useRef<HTMLDivElement>(null);
  const lastPointer = useRef<{ x: number; y: number } | null>(null);
  useEffect(() => {
    if (!hovering) return;
    const onScroll = () => {
      const r = viewportRef.current?.getBoundingClientRect();
      const pt = lastPointer.current;
      if (!r || !pt || pt.x < r.left || pt.x > r.right || pt.y < r.top || pt.y > r.bottom) setHovering(false);
    };
    return () => window.removeEventListener("scroll", onScroll);
  }, [hovering]);

  return (
    <section
      ref={sectionRef}
      id="work"
      className="rd-stack-section"
      aria-labelledby="rd-work-title"
      style={{ height: `calc(var(--rd-stage-h, 100svh) + ${N - 1} * var(--rd-step))` }}
    >
      <div ref={stageRef} className="rd-stack-sticky rd-wrap">
        <div className="rd-section-head">
          <h2 id="rd-work-title" className="rd-h2">
            Selected work
          </h2>
          <div className="rd-section-tools">
            <span className="rd-count" aria-live="polite">
              {String(active + 1).padStart(2, "0")} / {String(N).padStart(2, "0")}
            </span>
            <button type="button" className="rd-icon-btn" onClick={() => goTo(active - 1)} disabled={active === 0} aria-label="Previous project">
              <ArrowIcon dir="up" />
            </button>
            <button type="button" className="rd-icon-btn" onClick={() => goTo(active + 1)} disabled={active === N - 1} aria-label="Next project">
              <ArrowIcon dir="down" />
            </button>
          </div>
        </div>

        <div
          ref={viewportRef}
          className="rd-stack-viewport"
          onPointerMove={(e: PointerEvent) => {
            if (e.pointerType !== "mouse") return;
            lastPointer.current = { x: e.clientX, y: e.clientY };
            place(e.clientX, e.clientY, !hovering);
            if (!hovering) setHovering(true);
          }}
          onPointerLeave={() => setHovering(false)}
        >
          <div ref={stackRef} className="rd-stack">
            {work.map((item, i) => (
              <Card
                key={item.slug}
                item={item}
                index={i}
                progress={progress}
                height={height}
                flick={flick}
                active={i === active}
                onPick={goTo}
                onKey={onKey}
              />
            ))}
          </div>
        </div>
      </div>

      <AnimatePresence>
        {hovering ? (
          <motion.div
            className="rd-preview"
            style={{ x: sx, y: sy }}
            initial={{ opacity: 0, scale: 0.96, filter: "blur(4px)" }}
            animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
            exit={{ opacity: 0, scale: 0.98, transition: { duration: 0.12 } }}
            transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
            aria-hidden
          >
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.div
                key={current.slug}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16, ease: [0.23, 1, 0.32, 1] }}
              >
                <p className="rd-preview-top">
                  <span>{current.industry}</span>
                  <span>
                    {String(active + 1).padStart(2, "0")}/{String(N).padStart(2, "0")}
                  </span>
                </p>
                <p className="rd-preview-title">{current.title}</p>
                <p className="rd-preview-text">{current.summary}</p>
              </motion.div>
            </AnimatePresence>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </section>
  );
}
