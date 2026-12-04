"use client";

import Image from "next/image";
import { useReducedMotion } from "framer-motion";
import { Fragment, useCallback, useEffect, useRef, useState } from "react";
import { ArtifactOverlay } from "@/components/redesign/ArtifactOverlay";
import { PeekGroup } from "@/components/redesign/Peek";
import { ProfileGlow } from "@/components/redesign/ProfileGlow";
import { ContactChips } from "@/components/redesign/ProfileLinks";
import {
  artifacts,
  heroCells,
  offScreen,
  profile,
  site,
  type Artifact,
} from "@/data/redesign";

const AREAS = ["a", "b", "c", "d"] as const;

/**
 * Plays only while on screen and not paused, so four loops never run off-screen.
 * Pausing keeps the current frame; resuming continues from it.
 */
function CellVideo({ item, paused }: { item: Artifact; paused: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (paused) {
      v.pause();
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) =>
        entry.isIntersecting ? v.play().catch(() => {}) : v.pause(),
      { threshold: 0.2 },
    );
    io.observe(v);
    return () => io.disconnect();
  }, [paused]);
  return (
    <video
      ref={ref}
      src={item.video}
      poster={item.poster}
      muted
      loop
      playsInline
      preload="none"
      aria-hidden
    />
  );
}

function PlaybackIcon({ paused }: { paused: boolean }) {
  return (
    <svg viewBox="0 0 16 16" aria-hidden>
      {paused ? (
        <path d="M5.5 3.8v8.4a.6.6 0 0 0 .9.5l6.6-4.2a.6.6 0 0 0 0-1L6.4 3.3a.6.6 0 0 0-.9.5Z" fill="currentColor" />
      ) : (
        <>
          <rect x="4" y="3.5" width="2.6" height="9" rx="0.8" fill="currentColor" />
          <rect x="9.4" y="3.5" width="2.6" height="9" rx="0.8" fill="currentColor" />
        </>
      )}
    </svg>
  );
}

/** Opens the piece full screen; the link to the live piece lives in the overlay. */
function Cell({
  item,
  area,
  paused,
  onOpen,
}: {
  item: Artifact;
  area: string;
  paused: boolean;
  onOpen: (item: Artifact, from: HTMLElement) => void;
}) {
  const body = (
    <>
      <span className="rd-cell-media">
        {item.video ? (
          <CellVideo item={item} paused={paused} />
        ) : (
          <Image
            src={item.poster}
            alt=""
            fill
            sizes="400px"
            unoptimized={item.poster.endsWith(".svg")}
            style={{
              objectFit: "cover",
              objectPosition: item.focus ?? "center",
            }}
          />
        )}
      </span>
      <span className="rd-cap">
        <span className="rd-cap-title">{item.title}</span>
        <span className="rd-cap-text">{item.description}</span>
      </span>
    </>
  );
  return (
    <button
      type="button"
      className="rd-cell"
      style={{ gridArea: area }}
      onClick={(e) => onOpen(item, e.currentTarget)}
      aria-haspopup="dialog"
      aria-label={`${item.title}. ${item.description} Opens full screen.`}
    >
      {body}
    </button>
  );
}

export function Hero() {
  const cells = heroCells.map((slug) =>
    artifacts.find((a) => a.slug === slug)!,
  );
  // One playback state for all four videos. Until the visitor chooses, reduced motion means
  // no autoplay. Leaving or re-entering the hero never changes it.
  const reduce = useReducedMotion();
  const [choice, setChoice] = useState<"play" | "pause" | null>(null);
  const paused = choice ? choice === "pause" : !!reduce;
  // Full-screen view. The tiles pause underneath it so only one video plays.
  const [open, setOpen] = useState<Artifact | null>(null);
  const [opener, setOpener] = useState<HTMLElement | null>(null);
  const closed = useCallback(() => setOpen(null), []);
  return (
    <section id="intro" className="rd-wrap rd-hero" aria-label="Introduction">
      <div className="rd-grid">
        <div className="rd-profile">
          <ProfileGlow className="rd-profile-inner">
            <div className="rd-profile-group">
              <div className="rd-avatar">
                <Image
                  src={profile.photo.src}
                  alt={profile.photo.alt}
                  fill
                  priority
                  sizes="128px"
                  className="object-cover"
                  style={{
                    objectPosition: "50% 45%",
                    transform: "scale(2.4)",
                    transformOrigin: "40% 49%",
                  }}
                />
              </div>
              <h1 className="rd-profile-name">{site.name}</h1>
              <p className="rd-profile-role">
                {profile.role}
                {profile.location ? `, ${profile.location}` : ""}
              </p>
              <p className="rd-profile-intro">{profile.intro}</p>
              <p className="rd-profile-intro rd-profile-off">
                <PeekGroup
                  items={offScreen}
                  render={(peek) => (
                    <>
                      Off screen I&rsquo;m usually {peek(0)}, {peek(1)} or tinkering with {peek(2)}.
                    </>
                  )}
                />
              </p>
              <ContactChips />
            </div>
          </ProfileGlow>
        </div>
        {/* Each video tile gets its own toggle, placed right after it so CSS can reveal it on that
            tile's hover. Every toggle drives the one shared playback state. */}
        {cells.map((item, i) => (
          <Fragment key={item.slug}>
            <Cell
              item={item}
              area={AREAS[i]}
              paused={paused || !!open}
              onOpen={(it, from) => {
                setOpener(from);
                setOpen(it);
              }}
            />
            {item.video ? (
              <button
                type="button"
                className="rd-vid-toggle"
                style={{ gridArea: AREAS[i] }}
                data-paused={paused}
                onClick={() => setChoice(paused ? "play" : "pause")}
                aria-label={paused ? "Play all videos" : "Pause all videos"}
              >
                <PlaybackIcon paused={paused} />
              </button>
            ) : null}
          </Fragment>
        ))}
      </div>
      {open && opener ? <ArtifactOverlay item={open} origin={opener} onClosed={closed} /> : null}
    </section>
  );
}
