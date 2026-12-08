"use client";

import Image from "next/image";
import { useReducedMotion } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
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
 * On desktop (`auto`) loops while on screen. Otherwise still, playing only while its tile is hovered or
 * focused. `warm` starts the download once the pointer is in the hero; until then only the poster loads.
 */
function CellVideo({ item, playing, warm, auto }: { item: Artifact; playing: boolean; warm: boolean; auto: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  // Autoplay (desktop): loops while on screen, so four loops never run off-screen.
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const v = ref.current;
    if (!v || !auto) return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.2 });
    io.observe(v);
    return () => io.disconnect();
  }, [auto]);
  const play = playing || (auto && inView);
  useEffect(() => {
    const v = ref.current;
    if (!v || !warm || v.readyState > 0) return;
    v.preload = "auto";
    v.load();
  }, [warm]);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (play) v.play().catch(() => {});
    else v.pause();
  }, [play]);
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

/** Opens the piece full screen; the link to the live piece lives in the overlay. */
function Cell({
  item,
  area,
  playing,
  warm,
  auto,
  onHover,
  onOpen,
}: {
  item: Artifact;
  area: string;
  playing: boolean;
  warm: boolean;
  auto: boolean;
  onHover: (on: boolean) => void;
  onOpen: (item: Artifact, from: HTMLElement) => void;
}) {
  const body = (
    <>
      <span className="rd-cell-media">
        {item.video ? (
          <CellVideo item={item} playing={playing} warm={warm} auto={auto} />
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
      onPointerEnter={(e) => e.pointerType === "mouse" && onHover(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && onHover(false)}
      onFocus={(e) => e.currentTarget.matches(":focus-visible") && onHover(true)}
      onBlur={() => onHover(false)}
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
  // Desktop: the videos autoplay while on screen. Phones and tablets: tiles stay still, and a tap opens the
  // piece full screen, where it plays. Never with reduced motion (the full-screen view still plays, with controls).
  const reduce = useReducedMotion();
  const [hovered, setHovered] = useState<string | null>(null);
  const [warm, setWarm] = useState(false);
  // On desktop (a mouse and a wide screen) the videos autoplay while on screen; elsewhere they stay still.
  const [web, setWeb] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(hover: hover) and (pointer: fine) and (min-width: 1024px)");
    const sync = () => setWeb(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);
  // Full-screen view. The tiles stay still underneath it.
  const [open, setOpen] = useState<Artifact | null>(null);
  const [opener, setOpener] = useState<HTMLElement | null>(null);
  const closed = useCallback(() => setOpen(null), []);
  return (
    <section id="intro" className="rd-wrap rd-hero" aria-label="Introduction">
      <div
        className="rd-grid"
        onPointerEnter={(e) => e.pointerType === "mouse" && setWarm(true)}
      >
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
        {cells.map((item, i) => (
          <Cell
            key={item.slug}
            item={item}
            area={AREAS[i]}
            playing={hovered === item.slug && !open && !reduce}
            warm={warm && !reduce}
            auto={web && !open && !reduce}
            onHover={(on) => setHovered((h) => (on ? item.slug : h === item.slug ? null : h))}
            onOpen={(it, from) => {
              setOpener(from);
              setOpen(it);
            }}
          />
        ))}
      </div>
      {open && opener ? <ArtifactOverlay item={open} origin={opener} onClosed={closed} /> : null}
    </section>
  );
}
