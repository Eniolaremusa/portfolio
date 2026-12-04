import Link from "next/link";
import type { Article } from "@/data/redesign";

export function WritingList({ posts }: { posts: Article[] }) {
  return (
    <div className="rd-posts">
      {posts.map((post) => {
        const inner = (
          <>
            <h3 className="rd-post-title">{post.title}</h3>
            <span className="rd-post-status" data-status={post.status}>
              {post.status === "draft" ? "Soon" : `${post.date}${post.minutes ? ` · ${post.minutes} min` : ""}`}
            </span>
            <p className="rd-post-summary">{post.summary}</p>
          </>
        );
        return post.status === "published" ? (
          <Link key={post.slug} href={`/writing/${post.slug}`} className="rd-post">
            {inner}
          </Link>
        ) : (
          <div key={post.slug} className="rd-post">
            {inner}
          </div>
        );
      })}
    </div>
  );
}
