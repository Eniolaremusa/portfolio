import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { Toc, type TocItem } from "@/components/article/Toc";
import { BoldArrow } from "@/components/redesign/Icons";
import "@/app/article.css";

/** Two columns on wide screens: a sticky contents list and the article. */
export function ArticleLayout({
  toc,
  back = { href: "/#work", label: "Work" },
  children,
}: {
  toc: TocItem[];
  back?: { href: string; label: string };
  children: ReactNode;
}) {
  return (
    <div className="ar-layout">
      <Toc items={toc} back={back} />
      <article className="ar-body">{children}</article>
    </div>
  );
}

export function ArticleHeader({
  title,
  deck,
  meta,
}: {
  title: string;
  deck: string;
  meta: { label: string; value: string }[];
}) {
  return (
    <header className="ar-header">
      <h1 className="ar-title">{title}</h1>
      <p className="ar-deck">{deck}</p>
      <dl className="ar-meta">
        {meta.map((m) => (
          <div key={m.label}>
            <dt>{m.label}</dt>
            <dd>{m.value}</dd>
          </div>
        ))}
      </dl>
    </header>
  );
}

export function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className="ar-section" aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`} className="ar-h2">
        {title}
      </h2>
      {children}
    </section>
  );
}

/**
 * An image with an optional caption.
 * wide (default): the full body width, so figures share one width. text: the reading column only.
 */
export function Figure({
  src,
  alt,
  width,
  height,
  caption,
  size = "wide",
  priority,
  plain,
}: {
  src: string;
  alt: string;
  width: number;
  height: number;
  caption?: string;
  size?: "text" | "wide";
  priority?: boolean;
  /** No frame, for diagrams that bring their own background */
  plain?: boolean;
}) {
  return (
    <figure className="ar-fig" data-size={size}>
      <div className="ar-fig-media" data-plain={plain || undefined}>
        <Image
          src={src}
          alt={alt}
          width={width}
          height={height}
          priority={priority}
          sizes={size === "wide" ? "(max-width: 1099px) 92vw, 930px" : "(max-width: 760px) 92vw, 660px"}
        />
      </div>
      {caption ? <figcaption>{caption}</figcaption> : null}
    </figure>
  );
}

/**
 * Phone screens side by side in one landscape frame, each scaled to the same height.
 * Keeps mobile products at the shared figure width without a portrait image filling the page.
 */
export function Phones({
  screens,
  caption,
  priority,
}: {
  screens: { src: string; alt: string; width: number; height: number }[];
  caption?: string;
  priority?: boolean;
}) {
  return (
    <figure className="ar-fig" data-size="wide">
      <div className="ar-fig-media ar-phones" data-count={screens.length}>
        {screens.map((s) => (
          <Image
            key={s.src}
            src={s.src}
            alt={s.alt}
            width={s.width}
            height={s.height}
            priority={priority}
            unoptimized={s.src.endsWith(".svg")}
            sizes="(max-width: 760px) 40vw, 280px"
          />
        ))}
      </div>
      {caption ? <figcaption>{caption}</figcaption> : null}
    </figure>
  );
}

/** A short note set apart from the text by an indent and a hairline. */
export function Aside({ title, children }: { title: string; children: ReactNode }) {
  return (
    <aside className="ar-aside">
      <p className="ar-aside-title">{title}</p>
      <p>{children}</p>
    </aside>
  );
}

export function Stats({ items }: { items: { value: string; label: string }[] }) {
  return (
    <dl className="ar-stats">
      {items.map((s) => (
        <div key={s.label}>
          <dt>{s.value}</dt>
          <dd>{s.label}</dd>
        </div>
      ))}
    </dl>
  );
}

export function NextProject({ href, title, summary }: { href: string; title: string; summary: string }) {
  return (
    <Link href={href} className="ar-next">
      <span className="ar-next-label">Next case study</span>
      <span className="ar-next-title">
        {title}{" "}
        <span aria-hidden>
          <BoldArrow dir="right" />
        </span>
      </span>
      <span className="ar-next-summary">{summary}</span>
    </Link>
  );
}
