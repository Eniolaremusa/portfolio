import type { Metadata } from "next";
import { ArtifactTile } from "@/components/redesign/ArtifactTile";
import { RdShell } from "@/components/redesign/RdShell";
import { artifacts } from "@/data/redesign";

export const metadata: Metadata = {
  title: "Playground",
  description: "Small experiments in interaction and code.",
  alternates: { canonical: "/playground" },
};

export default function PlaygroundPage() {
  return (
    <RdShell>
      <div className="rd-page">
        <h1 className="rd-h1">Playground</h1>
        <p className="rd-page-lede">Small experiments in interaction and code.</p>
        <div className="rd-wall" style={{ marginTop: 40 }}>
          {artifacts.map((a) => (
            <ArtifactTile key={a.slug} item={a} sizes="(max-width: 700px) 90vw, 400px" />
          ))}
        </div>
      </div>
    </RdShell>
  );
}
