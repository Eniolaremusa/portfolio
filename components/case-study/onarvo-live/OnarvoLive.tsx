"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useRef, useState } from "react";
import type { KeyboardEvent, ReactNode } from "react";
import { ArtDefs } from "./art";
import {
  ACTIVITY,
  MEDS,
  REVIEWS,
  RULES,
  doseKey,
  matchRule,
  outcomeLabel,
  type Activity,
  type DoseRecord,
  type Med,
  type Outcome,
  type Review,
  type Rule,
  type Slot,
} from "./data";
import { Icon, type IconName } from "./icons";
import { ActivityScreen } from "./ActivityScreen";
import { AddFlow } from "./AddFlow";
import { Monitoring } from "./Monitoring";
import { Overview } from "./Overview";
import { Prescriptions } from "./Prescriptions";
import { Reviews } from "./Reviews";
import { Rules } from "./Rules";
import "./onarvo-live.css";

export type Tab = "overview" | "prescriptions" | "monitoring" | "rules" | "reviews" | "activity";
const TABS: { id: Tab; label: string }[] = [
  { id: "overview", label: "Overview" },
  { id: "prescriptions", label: "Prescriptions" },
  { id: "monitoring", label: "Monitoring" },
  { id: "rules", label: "Rules" },
  { id: "reviews", label: "Reviews" },
  { id: "activity", label: "Activity" },
];
/** Everything the screens read and change. One copy per prototype on the page. */
export interface Live {
  meds: Med[];
  records: Record<string, DoseRecord>;
  reviews: Review[];
  activity: Activity[];
  rules: Rule[];
  setRules: (r: Rule[]) => void;
  go: (tab: Tab) => void;
  /** Records a dose and returns the rule it set off, if any. */
  record: (day: string, medId: string, slot: Slot, outcome: Outcome) => Rule | undefined;
  markReviewed: (id: string, note: string) => void;
  setStatus: (medId: string, status: Med["status"]) => void;
  addMed: (m: Med) => void;
  openAdd: () => void;
  openId: string | null;
  setOpenId: (id: string | null) => void;
}

export const medName = (meds: Med[], id: string) => {
  const m = meds.find((x) => x.id === id)!;
  return `${m.name} ${m.strength}`;
};

/**
 * A working copy of the Onarvo Care medication screens.
 * `start` picks the tab it opens on; `adding` opens the add-a-prescription page straight away.
 */
export function OnarvoLive({ start = "overview", adding = false, label }: { start?: Tab; adding?: boolean; label: string }) {
  const [tab, setTab] = useState<Tab>(start);
  const [meds, setMeds] = useState(MEDS);
  const [records, setRecords] = useState<Record<string, DoseRecord>>({});
  const [reviews, setReviews] = useState(REVIEWS);
  const [activity, setActivity] = useState(ACTIVITY);
  const [rules, setRules] = useState(RULES);
  const [add, setAdd] = useState(adding);
  const [openId, setOpenId] = useState<string | null>(null);
  const reduce = useReducedMotion();
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const log = (text: string) => setActivity((list) => [{ id: `a${Date.now()}`, text, when: "Now" }, ...list]);

  const live: Live = {
    meds,
    records,
    reviews,
    activity,
    rules,
    setRules,
    go: (t) => {
      setAdd(false);
      setOpenId(null);
      setTab(t);
    },
    record: (day, medId, slot, outcome) => {
      setRecords((r) => ({ ...r, [doseKey(day, medId, slot)]: { outcome, by: "You", at: "Just now" } }));
      log(`You recorded ${medName(meds, medId)} as ${outcomeLabel(outcome).toLowerCase()}.`);
      if (outcome === "taken") return undefined;
      const rule = matchRule(rules, outcome, medId);
      if (rule)
        setReviews((list) => [
          { id: `v${Date.now()}`, medId, day, slot, outcome, rule: rule.name, assignee: rule.actions[0]?.to ?? "Care Manager", recordedBy: "You", status: "pending", note: "" },
          ...list,
        ]);
      return rule;
    },
    markReviewed: (id, note) => {
      const v = reviews.find((x) => x.id === id)!;
      setReviews((list) => list.map((x) => (x.id === id ? { ...x, status: "reviewed", note } : x)));
      log(`You marked ${medName(meds, v.medId)} as reviewed.`);
    },
    setStatus: (medId, status) => {
      setMeds((list) => list.map((m) => (m.id === medId ? { ...m, status } : m)));
      const verb = status === "active" ? "resumed" : status === "paused" ? "paused" : "discontinued";
      log(`You ${verb} ${medName(meds, medId)}.`);
    },
    addMed: (m) => {
      setMeds((list) => [...list, m]);
      log(`You added ${m.name} ${m.strength}.`);
      setAdd(false);
      setTab("prescriptions");
      setOpenId(m.id);
    },
    openAdd: () => setAdd(true),
    openId,
    setOpenId,
  };

  const pending = reviews.filter((r) => r.status === "pending").length;
  const current = TABS.find((t) => t.id === tab)!;

  function onTabKey(e: KeyboardEvent) {
    const i = TABS.findIndex((t) => t.id === tab);
    let n = i;
    if (e.key === "ArrowRight") n = (i + 1) % TABS.length;
    else if (e.key === "ArrowLeft") n = (i - 1 + TABS.length) % TABS.length;
    else return;
    e.preventDefault();
    live.go(TABS[n].id);
    tabRefs.current[n]?.focus();
  }

  let screen: ReactNode;
  if (tab === "overview") screen = <Overview live={live} />;
  else if (tab === "prescriptions") screen = <Prescriptions live={live} />;
  else if (tab === "monitoring") screen = <Monitoring live={live} />;
  else if (tab === "rules") screen = <Rules live={live} />;
  else if (tab === "reviews") screen = <Reviews live={live} />;
  else screen = <ActivityScreen live={live} />;

  return (
    <div className="oc" role="region" aria-label={label}>
      <ArtDefs />
      <div className="oc-main" inert={add || undefined}>
        <header className="oc-head">
          <h3 className="oc-title">{current.label}</h3>
          <div className="oc-tabs" role="tablist" aria-label="Medical history" onKeyDown={onTabKey}>
            {TABS.map((t, i) => (
              <button
                key={t.id}
                ref={(el) => {
                  tabRefs.current[i] = el;
                }}
                type="button"
                role="tab"
                aria-selected={tab === t.id}
                tabIndex={tab === t.id ? 0 : -1}
                onClick={() => live.go(t.id)}
              >
                {tab === t.id ? (
                  <motion.span
                    layoutId={`${label}-tab`}
                    className="oc-tab-pill"
                    transition={reduce ? { duration: 0 } : { type: "spring", duration: 0.32, bounce: 0.1 }}
                  />
                ) : null}
                <span className="oc-tab-text">
                  {t.label}
                  {t.id === "reviews" && pending ? <span className="oc-tab-count"> {pending}</span> : null}
                </span>
              </button>
            ))}
          </div>
        </header>

        <div className="oc-stage">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.div
              key={tab}
              className="oc-screen"
              role="tabpanel"
              initial={reduce ? false : { opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? undefined : { opacity: 0, transition: { duration: 0.1 } }}
              transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
            >
              {screen}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      <AnimatePresence>
        {add ? (
          <motion.div
            key="add"
            className="oc-page-over"
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: 12 }}
            transition={{ duration: 0.24, ease: [0.23, 1, 0.32, 1] }}
          >
            <AddFlow live={live} onClose={() => setAdd(false)} />
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

/* ---------- Small shared pieces ---------- */

const STATUS_LABEL = { active: "Active", paused: "Paused", discontinued: "Discontinued" } as const;
export function StatusBadge({ status }: { status: Med["status"] }) {
  return (
    <span className="oc-badge" data-status={status}>
      {STATUS_LABEL[status]}
    </span>
  );
}

export function OutcomeBadge({ outcome, pending }: { outcome?: Outcome; pending?: boolean }) {
  if (!outcome)
    return (
      <span className="oc-badge" data-tone={pending ? "pending" : "scheduled"}>
        {pending ? "Pending" : "Scheduled"}
      </span>
    );
  return (
    <span className="oc-badge" data-tone={outcome}>
      {outcomeLabel(outcome)}
    </span>
  );
}

/** A native select dressed as the app's menu button. */
export function Select<T extends string>({
  value,
  options,
  onChange,
  label,
  icon,
  className,
}: {
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
  label: string;
  icon?: IconName;
  className?: string;
}) {
  return (
    <span className={`oc-select ${className ?? ""}`} data-icon={icon ? "" : undefined}>
      {icon ? <Icon name={icon} size={16} className="oc-select-icon" /> : null}
      <select value={value} aria-label={label} onChange={(e) => onChange(e.target.value as T)}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <Icon name="AltArrowDown" size={14} className="oc-select-caret" />
    </span>
  );
}

/** A plain CSV download, so Export does what it says. */
export function downloadCsv(name: string, rows: string[][]) {
  const csv = rows.map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(",")).join("\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}
