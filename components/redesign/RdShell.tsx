import { MotionConfig } from "framer-motion";
import type { ReactNode } from "react";
import { Dock } from "@/components/redesign/Dock";
import { Footer } from "@/components/redesign/Footer";
import "@/app/redesign.css";

/** `dock={false}` drops the bottom nav, for case studies, which have their own contents list. */
export function RdShell({ children, dock = true }: { children: ReactNode; dock?: boolean }) {
  return (
    <MotionConfig reducedMotion="user">
      <div className="rd" data-dock={dock ? undefined : "off"}>
        <a href="#main" className="sr-only focus:not-sr-only">
          Skip to content
        </a>
        <main id="main">{children}</main>
        <Footer />
        {dock ? <Dock /> : null}
      </div>
    </MotionConfig>
  );
}
