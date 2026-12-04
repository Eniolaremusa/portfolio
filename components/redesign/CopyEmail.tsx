"use client";

import { useEffect, useRef, useState } from "react";
import { site } from "@/data/redesign";

interface CopyEmailProps {
  label?: string;
  className?: string;
}

/** Copies the email, then swaps the label to "Copied" with a short vertical slide. */
export function CopyEmail({ label = "Copy email", className = "" }: CopyEmailProps) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(site.email);
    } catch {
      window.location.href = `mailto:${site.email}`;
      return;
    }
    setCopied(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 1800);
  }

  return (
    <button
      type="button"
      onClick={copy}
      className={className}
      aria-label={copied ? "Email copied" : `${label}: ${site.email}`}
    >
      <span className="rd-btn-swap" aria-hidden>
        <span data-hidden={copied} data-dir="up">
          {label}
        </span>
        <span data-hidden={!copied}>Copied</span>
      </span>
      <span className="sr-only" role="status" aria-live="polite">
        {copied ? "Email copied to clipboard" : ""}
      </span>
    </button>
  );
}
