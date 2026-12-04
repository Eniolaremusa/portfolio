"use client";

import { AnimatePresence, animate, motion, useMotionValue, useReducedMotion } from "framer-motion";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { showWriting, site } from "@/data/redesign";

type Section = "intro" | "work" | "writing";

const sections: { key: Section; label: string }[] = [
  { key: "intro", label: "Hero" },
  { key: "work", label: "Work" },
  ...(showWriting ? [{ key: "writing" as const, label: "Writing" }] : []),
];

const EASE = [0.23, 1, 0.32, 1] as const;
/** Strong ease-out, no overshoot: the pill glides sideways and settles. */
const GLIDE = { duration: 0.32, ease: EASE };
const TOAST_MS = 1800;

/** Where each section starts. Work starts at its first card; Writing leaves a little air above. */
function targetTop(key: Section) {
  if (key === "intro") return 0;
  const el = document.getElementById(key);
  if (!el) return 0;
  const top = el.getBoundingClientRect().top + window.scrollY;
  if (key === "work") {
    // The stack pins below the top of the screen on tall screens: stop where it pins, on its first card.
    const stage = el.querySelector(".rd-stack-sticky");
    return Math.max(0, top - (stage ? parseFloat(getComputedStyle(stage).top) || 0 : 0));
  }
  return key === "writing" ? Math.max(0, top - 24) : top;
}

/**
 * Homepage scroll spy: the last section whose top has passed the middle of the viewport is active. Past the
 * last section (the footer) it stays on that section, rather than falling back to the first, which made the
 * pill jump to Hero and back at the end of the page.
 * Writing is short, so it also wins once the page can scroll no further.
 * While a dock-initiated scroll is running, the spy holds the clicked item so the
 * pill doesn't glide through every section on the way.
 */
function useSectionInView(enabled: boolean) {
  const [active, setActive] = useState<Section>("intro");
  const heldUntil = useRef(0);
  const held = useRef<Section | null>(null);

  const measure = useCallback(() => {
    if (held.current && performance.now() < heldUntil.current) return;
    held.current = null;
    const mid = window.innerHeight / 2;
    let current: Section = "intro";
    for (const key of ["intro", "work", "writing"] as const) {
      const r = document.getElementById(key)?.getBoundingClientRect();
      if (r && r.top <= mid) current = key;
    }
    const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4;
    const writingTop = document.getElementById("writing")?.getBoundingClientRect().top ?? Infinity;
    if (atEnd && writingTop < window.innerHeight * 0.8) current = "writing";
    setActive(current);
  }, []);

  useEffect(() => {
    if (!enabled) return;
    measure();
    const release = () => {
      heldUntil.current = 0;
      measure();
    };
    window.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("scrollend", release);
    return () => {
      window.removeEventListener("scroll", measure);
      window.removeEventListener("scrollend", release);
    };
  }, [enabled, measure]);

  const hold = useCallback((key: Section) => {
    held.current = key;
    // Released by scrollend; the timeout covers browsers without it.
    heldUntil.current = performance.now() + 1200;
    setActive(key);
  }, []);

  return { active, hold };
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden>
      <path d="m3.5 8.5 3 3 6-7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Dock() {
  const pathname = usePathname();
  const router = useRouter();
  const onHome = pathname === "/";
  const reduce = useReducedMotion();
  const { active: inView, hold } = useSectionInView(onHome);
  // Contact: copy the email, then confirm. While the toast shows, Contact is the active item.
  const [toast, setToast] = useState(false);
  const section: Section | null = onHome ? inView : pathname.startsWith("/writing") ? "writing" : null;
  const active: Section | "contact" | null = toast ? "contact" : section;

  // One pill for the whole bar. Only x and width change, so it can only travel sideways.
  const refs = useRef<Partial<Record<Section | "contact", HTMLElement | null>>>({});
  const x = useMotionValue(0);
  const width = useMotionValue(0);
  const opacity = useMotionValue(0);
  const placed = useRef(false);
  // On desktop the bar sits at the top and the toast hangs below it, so it drops in rather than rises.
  const [atTop, setAtTop] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const sync = () => setAtTop(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);
  const dir = atTop ? -1 : 1;

  useLayoutEffect(() => {
    const el = active ? refs.current[active] : null;
    if (!el) {
      animate(opacity, 0, { duration: 0.16, ease: "easeOut" });
      return;
    }
    if (!placed.current || reduce || opacity.get() === 0) {
      x.set(el.offsetLeft);
      width.set(el.offsetWidth);
      placed.current = true;
    } else {
      animate(x, el.offsetLeft, GLIDE);
      animate(width, el.offsetWidth, GLIDE);
    }
    animate(opacity, 1, { duration: 0.18, ease: "easeOut" });
  }, [active, reduce, x, width, opacity]);

  function go(key: Section) {
    if (!onHome) {
      router.push(key === "intro" ? "/" : `/#${key}`);
      return;
    }
    hold(key);
    setToast(false);
    window.scrollTo({ top: targetTop(key), behavior: reduce ? "auto" : "smooth" });
  }

  // Repeat clicks extend the toast rather than replay it.
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const copying = useRef(false);
  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  async function contact() {
    if (copying.current) return;
    copying.current = true;
    try {
      await navigator.clipboard.writeText(site.email);
      setToast(true);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setToast(false), TOAST_MS);
    } catch {
      window.location.href = `mailto:${site.email}`;
    } finally {
      copying.current = false;
    }
  }

  return (
    <nav className="rd-dock" aria-label="Primary">
      <motion.span className="rd-dock-pill" style={{ x, width, opacity }} aria-hidden />
      {sections.map((s) => {
        const isActive = active === s.key;
        return (
          <a
            key={s.key}
            ref={(el) => {
              refs.current[s.key] = el;
            }}
            href={s.key === "intro" ? "/" : `/#${s.key}`}
            onClick={(e) => {
              if (e.metaKey || e.ctrlKey || e.shiftKey) return;
              e.preventDefault();
              go(s.key);
            }}
            className="rd-dock-item"
            data-active={isActive}
            aria-current={isActive ? "true" : undefined}
          >
            {s.label}
          </a>
        );
      })}
      <button
        type="button"
        ref={(el) => {
          refs.current.contact = el;
        }}
        className="rd-dock-item"
        data-active={active === "contact"}
        onClick={contact}
        aria-label={`Contact: copy ${site.email}`}
      >
        Contact
      </button>

      <AnimatePresence>
        {toast ? (
          <motion.div
            className="rd-toast"
            initial={{ opacity: 0, y: 6 * dir, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1, transition: { duration: 0.22, ease: EASE } }}
            exit={{ opacity: 0, y: 4 * dir, scale: 0.98, transition: { duration: 0.15, ease: "easeOut" } }}
          >
            <CheckIcon />
            Email copied
          </motion.div>
        ) : null}
      </AnimatePresence>
      <span className="sr-only" role="status" aria-live="polite">
        {toast ? "Email copied" : ""}
      </span>
    </nav>
  );
}
