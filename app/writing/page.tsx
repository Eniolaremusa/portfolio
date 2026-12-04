import type { Metadata } from "next";
import { RdShell } from "@/components/redesign/RdShell";
import { WritingList } from "@/components/redesign/WritingList";
import { notFound } from "next/navigation";
import { showWriting, writing } from "@/data/redesign";

export const metadata: Metadata = {
  title: "Writing",
  description: "Notes on design process, decisions and experiments.",
  alternates: { canonical: "/writing" },
};

export default function WritingPage() {
  if (!showWriting) notFound();
  return (
    <RdShell>
      <div className="rd-page rd-page-narrow">
        <h1 className="rd-h1">Writing</h1>
        <p className="rd-page-lede">Notes on process and the decisions behind the work.</p>
        <div style={{ marginTop: 40 }}>
          <WritingList posts={writing} />
        </div>
      </div>
    </RdShell>
  );
}
