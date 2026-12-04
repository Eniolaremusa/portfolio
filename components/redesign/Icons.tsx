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
