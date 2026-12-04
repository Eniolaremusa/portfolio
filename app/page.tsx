import { Hero } from "@/components/redesign/Hero";
import { NameIntro } from "@/components/redesign/NameIntro";
import { RdShell } from "@/components/redesign/RdShell";
import { WorkStack } from "@/components/redesign/WorkStack";
import { WritingSection } from "@/components/redesign/WritingSection";
import { showWriting } from "@/data/redesign";

export default function HomePage() {
  return (
    <RdShell>
      <NameIntro />
      <Hero />
      <WorkStack />
      {showWriting ? <WritingSection /> : null}
    </RdShell>
  );
}
