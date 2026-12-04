"use client";

import { AnimatePresence, animate, motion, useMotionValue, useReducedMotion } from "framer-motion";
import Link from "next/link";
import { BoldArrow } from "@/components/redesign/Icons";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";

export interface TocItem {
  id: string;
  label: string;
}

const EASE = [0.23, 1, 0.32, 1] as const;

/**
 * Section in view: the last heading that has passed 30% of the viewport.
 * During a click-initiated smooth scroll the clicked item is held, so the
 * highlight goes straight there instead of stepping through every section.
 */
function useActiveSection(items: TocItem[]) {
  const [active, setActive] = useState(items[0]?.id);
  const heldUntil = useRef(0);
  const clicked = useRef<string | null>(null);

  const measure = useCallback(() => {
    if (performance.now() < heldUntil.current) return;
    const line = window.innerHeight * 0.3;
    let current = items[0]?.id;
    for (const item of items) {
      const el = document.getElementById(item.id);
      if (el && el.getBoundingClientRect().top <= line) current = item.id;
    }
    const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4;
    if (atEnd) {
      // Short closing sections can't reach the line. Keep a section the reader asked for if it's on screen.
      const pick = clicked.current ? document.getElementById(clicked.current)?.getBoundingClientRect() : null;
      current = pick && pick.top < window.innerHeight && pick.bottom > 0 ? clicked.current! : items[items.length - 1]?.id;
    } else {
      clicked.current = null;
    }
    setActive(current);
  }, [items]);

  useEffect(() => {
    measure();
    const release = () => {
      heldUntil.current = 0;
      measure();
    };
    window.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("scrollend", release);
    window.addEventListener("resize", measure);
    return () => {
      window.removeEventListener("scroll", measure);
      window.removeEventListener("scrollend", release);
      window.removeEventListener("resize", measure);
    };
  }, [measure]);

  const hold = useCallback((id: string) => {
    clicked.current = id;
    heldUntil.current = performance.now() + 1200;
    setActive(id);
  }, []);

  return { active, hold };
}

export function Toc({ items, back }: { items: TocItem[]; back: { href: string; label: string } }) {
  const reduce = useReducedMotion();
  const { active, hold } = useActiveSection(items);
  const [open, setOpen] = useState(false);
  const activeLabel = items.find((i) => i.id === active)?.label ?? "";

  function go(id: string) {
    const el = document.getElementById(id);
    if (!el) return;
    hold(id);
    setOpen(false);
    const offset = window.matchMedia("(max-width: 1099px)").matches ? 72 : 40;
    const top = el.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top, behavior: reduce ? "auto" : "smooth" });
    history.replaceState(null, "", `#${id}`);
  }

  // Desktop indicator: a short bar on the track that glides to the active item.
  const listRef = useRef<HTMLOListElement>(null);
  const y = useMotionValue(0);
  const h = useMotionValue(0);
  const placed = useRef(false);
  useLayoutEffect(() => {
    const el = listRef.current?.querySelector<HTMLElement>(`[data-id="${active}"]`);
    if (!el) return;
    if (!placed.current || reduce) {
      y.set(el.offsetTop);
      h.set(el.offsetHeight);
      placed.current = true;
    } else {
      animate(y, el.offsetTop, { duration: 0.28, ease: EASE });
      animate(h, el.offsetHeight, { duration: 0.28, ease: EASE });
    }
  }, [active, reduce, y, h]);

  // Close the mobile panel on Escape or an outside tap.
  const barRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onDown = (e: PointerEvent) => {
      if (!barRef.current?.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  const list = (
    <ol ref={listRef} className="ar-toc-list">
      {items.map((item) => (
        <li key={item.id} data-id={item.id}>
          <a
            href={`#${item.id}`}
            data-active={item.id === active}
            aria-current={item.id === active ? "location" : undefined}
            onClick={(e) => {
              e.preventDefault();
              go(item.id);
            }}
          >
            {item.label}
          </a>
        </li>
      ))}
    </ol>
  );

  return (
    <>
      <nav className="ar-toc" aria-label="Contents">
        <Link href={back.href} className="ar-back">
          <BoldArrow dir="left" /> {back.label}
        </Link>
        <div className="ar-toc-track">
          <motion.span className="ar-toc-bar" style={{ y, height: h }} aria-hidden />
          {list}
        </div>
      </nav>

      <div ref={barRef} className="ar-tocbar">
        <button
          type="button"
          className="ar-tocbar-btn"
          aria-expanded={open}
          aria-controls="ar-tocbar-panel"
          onClick={() => setOpen((o) => !o)}
        >
          <span className="ar-tocbar-label">Contents</span>
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={activeLabel}
              className="ar-tocbar-current"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: EASE }}
            >
              {activeLabel}
            </motion.span>
          </AnimatePresence>
          <motion.svg
            viewBox="0 0 16 16"
            className="ar-tocbar-chev"
            animate={{ rotate: open ? 180 : 0 }}
            transition={{ duration: 0.22, ease: EASE }}
            aria-hidden
          >
            <path d="M3.5 6 8 10.5 12.5 6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </motion.svg>
        </button>
        <AnimatePresence>
          {open ? (
            <motion.div
              id="ar-tocbar-panel"
              className="ar-tocbar-panel"
              initial={{ opacity: 0, y: -6, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1, transition: { duration: 0.22, ease: EASE } }}
              exit={{ opacity: 0, y: -4, scale: 0.99, transition: { duration: 0.14, ease: "easeOut" } }}
            >
              {list}
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </>
  );
}
