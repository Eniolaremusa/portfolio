const PATHS = {
  up: "M3.5 10 8 5.5l4.5 4.5",
  down: "M3.5 6 8 10.5 12.5 6",
  left: "M10 3.5 5.5 8l4.5 4.5",
  right: "M6 3.5 10.5 8 6 12.5",
} as const;

export function ArrowIcon({ dir }: { dir: keyof typeof PATHS }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden>
      <path d={PATHS[dir]} stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const BOLD = {
  "up-right": "M4.5 11.5 11 5M5.5 4.75h5.75v5.75",
  right: "M2.75 8h9.5M8 3.75 12.25 8 8 12.25",
  left: "M13.25 8h-9.5M8 3.75 3.75 8 8 12.25",
} as const;

/** The bold, square-capped arrow drawn from the uploaded PNG; used for every "go somewhere" link. */
export function BoldArrow({ dir }: { dir: keyof typeof BOLD }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden>
      <path d={BOLD[dir]} stroke="currentColor" strokeWidth="2" strokeLinecap="square" />
    </svg>
  );
}
