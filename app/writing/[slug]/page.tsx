import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { RdShell } from "@/components/redesign/RdShell";
import { showWriting, writing } from "@/data/redesign";

interface Props {
  params: Promise<{ slug: string }>;
}

const published = () => (showWriting ? writing.filter((p) => p.status === "published") : []);

export const dynamicParams = false;

export function generateStaticParams() {
  return published().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = published().find((p) => p.slug === slug);
  return post ? { title: post.title, description: post.summary } : {};
}

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params;
  const post = published().find((p) => p.slug === slug);
  if (!post) notFound();

  return (
    <RdShell>
      <article className="rd-page rd-page-narrow rd-article">
        <Link href="/writing" className="rd-small">
          Writing
        </Link>
        <h1 className="rd-h1" style={{ marginTop: 12 }}>
          {post.title}
        </h1>
        <p className="rd-small" style={{ marginTop: 12 }}>
          {post.date}
          {post.minutes ? ` · ${post.minutes} min read` : ""}
        </p>
        {post.body?.map((para, i) => <p key={i}>{para}</p>)}
      </article>
    </RdShell>
  );
}
