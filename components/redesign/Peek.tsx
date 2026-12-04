"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";

const EASE = [0.23, 1, 0.32, 1] as const;
const SHOW = { opacity: 1, scale: 1, transition: { duration: 0.22, ease: EASE } };
const HIDE = { opacity: 0, scale: 0.9, transition: { duration: 0.16, ease: EASE } };
/** Grace period for crossing the ", " between words without counting it as leaving the group. */
const LEAVE_GRACE = 140;

interface PeekItem {
  word: string;
  src: string;
  alt: string;
}

/**
 * A sentence of phrases that share one photo card. The card enters when the group is first
 * entered, swaps its photo and position instantly while moving between phrases, and exits only
 * when the pointer (or focus) leaves the whole group. It stays mounted throughout, so any
 * interruption animates from wherever the card is.
 */
export function PeekGroup({
  items,
  render,
}: {
  items: readonly PeekItem[];
  /** Lays the phrases out inside the sentence. */
  render: (peek: (i: number) => ReactNode) => ReactNode;
}) {
  const [active, setActive] = useState<number | null>(null);
  // The last phrase shown, so the photo doesn't vanish mid-exit.
  const [shown, setShown] = useState(0);
  const [anchor, setAnchor] = useState({ x: 0, y: 0 });
  const rootRef = useRef<HTMLSpanElement>(null);
  const wordRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const leaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (leaveTimer.current) clearTimeout(leaveTimer.current);
  }, []);

  function cancelLeave() {
    if (leaveTimer.current) clearTimeout(leaveTimer.current);
    leaveTimer.current = null;
  }

  function enter(i: number) {
    cancelLeave();
    const root = rootRef.current;
    const word = wordRefs.current[i];
    if (root && word) {
      // Anchor above the first line of the phrase, in case it wraps.
      const r = word.getClientRects()[0] ?? word.getBoundingClientRect();
      const base = root.getBoundingClientRect();
      setAnchor({ x: r.left + r.width / 2 - base.left, y: r.top - base.top });
    }
    setShown(i);
    setActive(i);
  }

  function leave(delay = LEAVE_GRACE) {
    cancelLeave();
    leaveTimer.current = setTimeout(() => setActive(null), delay);
  }

  const open = active !== null;

  const peek = (i: number) => (
    <span
      key={i}
      ref={(el) => {
        wordRefs.current[i] = el;
      }}
      className="rd-peek"
      tabIndex={0}
      role="button"
      aria-expanded={active === i}
      onPointerEnter={(e) => e.pointerType === "mouse" && enter(i)}
      onPointerLeave={(e) => e.pointerType === "mouse" && leave()}
      onFocus={() => enter(i)}
      onBlur={() => leave()}
      onClick={(e) => {
        if ((e.nativeEvent as PointerEvent).pointerType === "mouse") return;
        if (active === i) leave(0);
        else enter(i);
      }}
      onKeyDown={(e) => e.key === "Escape" && leave(0)}
    >
      {items[i].word}
    </span>
  );

  return (
    <span ref={rootRef} className="rd-peek-group">
      {render(peek)}
      <span className="rd-peek-anchor" style={{ left: anchor.x, top: anchor.y }} aria-hidden={!open}>
        <motion.span className="rd-peek-card" initial={false} animate={open ? SHOW : HIDE}>
          {items.map((item, i) => (
            <Image
              key={item.src}
              src={item.src}
              alt={i === shown ? item.alt : ""}
              fill
              sizes="240px"
              className="object-cover"
              style={{ opacity: i === shown ? 1 : 0 }}
            />
          ))}
        </motion.span>
      </span>
    </span>
  );
}
