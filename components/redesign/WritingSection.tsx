import Link from "next/link";
import { WritingList } from "@/components/redesign/WritingList";
import { writing } from "@/data/redesign";

export function WritingSection() {
  return (
    <section className="rd-section rd-wrap" id="writing" aria-labelledby="rd-writing-title">
      <div className="rd-section-head">
        <h2 id="rd-writing-title" className="rd-h2">
          Writing
        </h2>
        <Link href="/writing" className="rd-cta">
          All posts
        </Link>
      </div>
      <WritingList posts={writing.slice(0, 3)} />
    </section>
  );
}
