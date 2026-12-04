"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import type { CSSProperties, MouseEvent, PointerEvent } from "react";
import type { Artifact } from "@/data/redesign";

/** Mounted only while active, so nothing downloads until asked. */
function HoverVideo({ src }: { src: string }) {
  const [ready, setReady] = useState(false);
  return (
    <video
      ref={(el) => {
        el?.play().catch(() => {});
      }}
      src={src}
      muted
      loop
      playsInline
      preload="auto"
      onPlaying={() => setReady(true)}
      data-ready={ready}
      aria-hidden
    />
  );
}

interface Props {
  item: Artifact;
  style?: CSSProperties;
  className?: string;
  sizes?: string;
}

/**
 * Names stay hidden until hover or focus. On touch, the first tap reveals the
 * name and the second tap opens the artifact.
 */
export function ArtifactTile({ item, style, className = "", sizes = "320px" }: Props) {
  const [reveal, setReveal] = useState(false);
  const [lastPointer, setLastPointer] = useState<string>("mouse");

  const handlers = {
    onPointerEnter: (e: PointerEvent) => {
      setLastPointer(e.pointerType);
      if (e.pointerType === "mouse") setReveal(true);
    },
    onPointerDown: (e: PointerEvent) => setLastPointer(e.pointerType),
    onPointerLeave: (e: PointerEvent) => {
      if (e.pointerType === "mouse") setReveal(false);
    },
    onFocus: () => setReveal(true),
    onBlur: () => setReveal(false),
    onClick: (e: MouseEvent) => {
      if (lastPointer !== "mouse" && !reveal) {
        e.preventDefault();
        setReveal(true);
      }
    },
  };

  const body = (
    <>
      <span className="rd-art-media">
        <Image
          src={item.poster}
          alt=""
          fill
          sizes={sizes}
          className="object-cover"
          style={{ objectPosition: item.focus ?? "center" }}
          unoptimized={item.poster.endsWith(".svg")}
        />
        {item.video && reveal && lastPointer === "mouse" ? <HoverVideo src={item.video} /> : null}
      </span>
      <span className="rd-cap">
        <span className="rd-cap-title">
          {item.title}
          {item.href ? <span aria-hidden>{item.external ? "↗" : "→"}</span> : null}
        </span>
        <span className="rd-cap-text">{item.description}</span>
      </span>
    </>
  );

  const shared = {
    className: `rd-art ${className}`,
    style: { aspectRatio: item.aspect, ...style },
    "data-reveal": reveal,
    "aria-label": `${item.title}${item.external ? " (opens in a new tab)" : ""}`,
    ...handlers,
  };

  if (!item.href) {
    const { "aria-label": _label, ...rest } = shared;
    void _label;
    return <div {...rest}>{body}</div>;
  }
  return item.external ? (
    <a href={item.href} target="_blank" rel="noopener noreferrer" {...shared}>
      {body}
    </a>
  ) : (
    <Link href={item.href} {...shared}>
      {body}
    </Link>
  );
}
