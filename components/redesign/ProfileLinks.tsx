import { CopyEmail } from "@/components/redesign/CopyEmail";
import { site } from "@/data/redesign";

/** Outlined text chips: Email copies the address, the others open in a new tab. Used in the profile and footer. */
export function ContactChips({ className = "rd-chips" }: { className?: string }) {
  return (
    <div className={className}>
      <CopyEmail label="Email" className="rd-chip" />
      <a className="rd-chip" href={site.linkedin} target="_blank" rel="noopener noreferrer">
        LinkedIn
      </a>
      <a className="rd-chip" href={site.github} target="_blank" rel="noopener noreferrer">
        GitHub
      </a>
    </div>
  );
}
