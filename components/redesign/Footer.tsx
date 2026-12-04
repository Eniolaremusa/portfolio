import { ContactChips } from "@/components/redesign/ProfileLinks";
import { profile, site } from "@/data/redesign";

export function Footer() {
  return (
    <footer id="contact" className="rd-wrap rd-footer">
      <div>
        <p className="rd-footer-name">{site.name}</p>
        <p className="rd-small">{profile.role}</p>
      </div>
      <ContactChips className="rd-chips rd-footer-chips" />
    </footer>
  );
}
