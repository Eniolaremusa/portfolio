"use client";

import type { Live } from "./OnarvoLive";

/** Who changed what on this patient's medication, newest first. */
export function ActivityScreen({ live }: { live: Live }) {
  return (
    <ul className="oc-activity" aria-label="Activity">
      {live.activity.map((a) => (
        <li key={a.id}>
          <span>{a.text}</span>
          <span className="oc-3">{a.when}</span>
        </li>
      ))}
    </ul>
  );
}
