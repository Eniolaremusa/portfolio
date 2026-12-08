"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { FormArt } from "./art";
import {
  OUTCOMES,
  SLOT_GROUP,
  SLOT_TIME,
  TODAY,
  actionText,
  doseKey,
  formLabel,
  iso,
  longDay,
  outcomeLabel,
  parse,
  seededRecord,
  type DoseRecord,
  type Med,
  type Outcome,
  type Rule,
  type Slot,
} from "./data";
import { Icon } from "./icons";
import { OutcomeBadge, Select, downloadCsv, type Live } from "./OnarvoLive";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
type OutcomeFilter = "all" | Outcome | "pending";
type Dose = { day: string; med: Med; slot: Slot; rec?: DoseRecord };

function dosesOn(live: Live, day: string): Dose[] {
  const out: Dose[] = [];
  for (const slot of ["am", "pm"] as Slot[])
    for (const med of live.meds) {
      if (!med.slots.includes(slot) || day < med.start) continue;
      // Paused or stopped medication drops off the days still to come.
      if (med.status !== "active" && day > TODAY) continue;
      out.push({ day, med, slot, rec: live.records[doseKey(day, med.id, slot)] ?? seededRecord(day, med.id, slot) });
    }
  return out;
}

const isPending = (d: Dose) => !d.rec && d.day === TODAY;
const matches = (d: Dose, med: string, outcome: OutcomeFilter) =>
  (med === "all" || d.med.id === med) &&
  (outcome === "all" || (outcome === "pending" ? isPending(d) : d.rec?.outcome === outcome));

/** The chip on a calendar day, as in the app: pending first, then no visit, then a count. */
function dayTag(doses: Dose[]) {
  if (!doses.length) return null;
  const pending = new Set(doses.filter(isPending).map((d) => d.med.id)).size;
  if (pending) return { label: `${pending} pending`, tone: "pending" };
  const noVisit = new Set(doses.filter((d) => d.rec?.outcome === "no-visit").map((d) => d.med.id)).size;
  if (noVisit) return { label: noVisit === 1 ? "No visit" : `${noVisit} no visits`, tone: "no-visit" };
  const meds = new Set(doses.map((d) => d.med.id)).size;
  return { label: meds === 1 ? "1 med" : `${meds} meds`, tone: "count" };
}

export function Monitoring({ live }: { live: Live }) {
  const reduce = useReducedMotion();
  const [day, setDay] = useState(TODAY);
  const [month, setMonth] = useState(() => {
    const d = parse(TODAY);
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });
  const [view, setView] = useState<"calendar" | "list">("calendar");
  const [med, setMed] = useState("all");
  const [outcome, setOutcome] = useState<OutcomeFilter>("all");
  const [sheet, setSheet] = useState<Dose | null>(null);
  const listRef = useRef<HTMLElement>(null);
  const jump = useRef(false);

  // After a day is picked, bring its doses into view inside the frame, never by scrolling the page.
  useEffect(() => {
    if (!jump.current) return;
    jump.current = false;
    const el = listRef.current;
    const box = el?.closest(".oc-screen");
    if (!el || !box) return;
    const top = el.getBoundingClientRect().top - box.getBoundingClientRect().top + box.scrollTop - 16;
    if (el.getBoundingClientRect().top > box.getBoundingClientRect().bottom - 120)
      box.scrollTo({ top, behavior: reduce ? "auto" : "smooth" });
  }, [day, reduce]);

  const pick = (d: string) => {
    jump.current = true;
    setDay(d);
    const p = parse(d);
    if (p.getMonth() !== month.getMonth()) setMonth(new Date(p.getFullYear(), p.getMonth(), 1));
  };

  // Six weeks from the Monday on or before the 1st.
  const lead = (month.getDay() + 6) % 7;
  const cells = Array.from({ length: 42 }, (_, i) => iso(new Date(month.getFullYear(), month.getMonth(), 1 - lead + i)));
  const monthLabel = month.toLocaleDateString("en-GB", { month: "long", year: "numeric" });
  const step = (by: number) => {
    const next = new Date(month.getFullYear(), month.getMonth() + by, 1);
    setMonth(next);
    if (view === "list") setDay(iso(next));
  };

  // The week list: the seven days of the selected day's week.
  const monday = (() => {
    const p = parse(day);
    return new Date(p.getFullYear(), p.getMonth(), p.getDate() - ((p.getDay() + 6) % 7));
  })();
  const week = Array.from({ length: 7 }, (_, i) => iso(new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i)));

  const exportCsv = () => {
    const rows = cells.filter((c) => parse(c).getMonth() === month.getMonth()).flatMap((c) => dosesOn(live, c));
    downloadCsv("monitoring.csv", [
      ["Date", "Time", "Medication", "Outcome", "Recorded by"],
      ...rows.map((d) => [d.day, SLOT_TIME[d.slot], `${d.med.name} ${d.med.strength}`, d.rec ? outcomeLabel(d.rec.outcome) : "Scheduled", d.rec?.by ?? ""]),
    ]);
  };

  return (
    <div className="oc-mon">
      <div className="oc-toolbar">
        <span className="oc-toolbar-start">
          <span className="oc-icon-seg" role="radiogroup" aria-label="View">
            <button type="button" role="radio" aria-checked={view === "calendar"} aria-label="Calendar" onClick={() => setView("calendar")}>
              <Icon name="Calendar" size={16} />
            </button>
            <button type="button" role="radio" aria-checked={view === "list"} aria-label="List" onClick={() => setView("list")}>
              <Icon name="List" size={16} />
            </button>
          </span>
          <span className="oc-month-nav">
            <button type="button" aria-label="Previous month" onClick={() => step(-1)}>
              <Icon name="AltArrowLeft" size={14} />
            </button>
            <span className="oc-month">{view === "calendar" ? monthLabel : `Week of ${parse(week[0]).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}`}</span>
            <button type="button" aria-label="Next month" onClick={() => step(1)}>
              <Icon name="AltArrowRight" size={14} />
            </button>
          </span>
          <button type="button" className="oc-btn" disabled={day === TODAY && month.getMonth() === parse(TODAY).getMonth()} onClick={() => pick(TODAY)}>
            Today
          </button>
        </span>
        <span className="oc-toolbar-end">
          <Select
            label="Medication"
            icon="Filter"
            value={med}
            onChange={setMed}
            options={[{ value: "all", label: "Medication" }, ...live.meds.filter((m) => m.slots.length).map((m) => ({ value: m.id, label: m.name }))]}
          />
          <Select<OutcomeFilter>
            label="Outcome"
            icon="ClipboardCheck"
            value={outcome}
            onChange={setOutcome}
            options={[{ value: "all", label: "Outcome" }, ...OUTCOMES, { value: "pending", label: "Pending" }]}
          />
          <button type="button" className="oc-btn oc-btn-brand" onClick={exportCsv}>
            Export
          </button>
        </span>
      </div>

      {view === "calendar" ? (
        <div className="oc-cal" aria-label={monthLabel}>
          <div className="oc-cal-head" aria-hidden>
            {WEEKDAYS.map((w) => (
              <span key={w}>
                {w}
              </span>
            ))}
          </div>
          <div className="oc-cal-body">
            {cells.map((c) => {
              const inMonth = parse(c).getMonth() === month.getMonth();
              const doses = dosesOn(live, c).filter((d) => matches(d, med, outcome));
              const tag = inMonth ? dayTag(doses) : null;
              return (
                <button
                  key={c}
                  type="button"
                  className="oc-cal-cell"
                  data-out={!inMonth || undefined}
                  aria-pressed={c === day}
                  aria-current={c === TODAY ? "date" : undefined}
                  aria-label={`${longDay(c)}${tag ? `. ${tag.label}` : ""}`}
                  onClick={() => pick(c)}
                >
                  <span className="oc-cal-num" data-today={c === TODAY || undefined}>
                    {parse(c).getDate()}
                  </span>
                  {tag ? (
                    <span className="oc-tag" data-tone={tag.tone}>
                      {tag.label}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      <section ref={listRef} className="oc-days">
        {(view === "calendar" ? [day] : week).map((d) => (
          <DaySchedule key={d} day={d} doses={dosesOn(live, d).filter((x) => matches(x, med, outcome))} onOpen={setSheet} />
        ))}
      </section>

      <AnimatePresence>
        {sheet ? (
          <motion.div
            key="sheet"
            className="oc-sheet-scrim"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={(e) => e.target === e.currentTarget && setSheet(null)}
          >
            <motion.aside
              className="oc-sheet"
              role="dialog"
              aria-label="Dose details"
              initial={reduce ? { opacity: 0 } : { x: "100%" }}
              animate={reduce ? { opacity: 1 } : { x: 0 }}
              exit={reduce ? { opacity: 0 } : { x: "100%" }}
              transition={{ duration: 0.3, ease: [0.32, 0.72, 0, 1] }}
            >
              <DoseSheet dose={sheet} live={live} onClose={() => setSheet(null)} />
            </motion.aside>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

function DaySchedule({ day, doses, onOpen }: { day: string; doses: Dose[]; onOpen: (d: Dose) => void }) {
  return (
    <div className="oc-day">
      <h4 className="oc-day-title">{longDay(day)}</h4>
      {doses.length === 0 ? (
        <p className="oc-day-empty">No administrations match these filters.</p>
      ) : (
        <div className="oc-day-card">
          {(["am", "pm"] as Slot[]).map((slot) => {
            const rows = doses.filter((d) => d.slot === slot);
            if (!rows.length) return null;
            return (
              <div key={slot} className="oc-group">
                <p className="oc-group-head">
                  <span>{SLOT_GROUP[slot]}</span>
                  <span>
                    {rows.length} {rows.length === 1 ? "administration" : "administrations"}
                  </span>
                </p>
                {rows.map((d) => (
                  <button key={d.med.id} type="button" className="oc-dose" onClick={() => onOpen(d)}>
                    <span>
                      <span className="oc-dose-name">{d.med.name}</span>
                      <span className="oc-2 oc-block">
                        {d.med.strength} · {d.med.amount} · {SLOT_TIME[d.slot]}
                        {d.rec ? ` · ${d.rec.by}` : ""}
                      </span>
                    </span>
                    <OutcomeBadge outcome={d.rec?.outcome} pending={isPending(d)} />
                  </button>
                ))}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function DoseSheet({ dose, live, onClose }: { dose: Dose; live: Live; onClose: () => void }) {
  const rec = live.records[doseKey(dose.day, dose.med.id, dose.slot)] ?? dose.rec;
  const [choice, setChoice] = useState<Outcome | "">("");
  const [result, setResult] = useState<{ rule?: Rule } | null>(null);
  const canRecord = !rec && dose.day <= TODAY;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  const rows: [string, string][] = [
    ["Date", longDay(dose.day)],
    ["Time", SLOT_TIME[dose.slot]],
    ["Dose", `${dose.med.strength} · ${dose.med.amount}`],
    ["Form", `${formLabel(dose.med.form)}, ${dose.med.route.toLowerCase()}`],
    ["Support", dose.med.support],
    ["Instructions", dose.med.instructions],
  ];

  return (
    <div className="oc-sheet-inner">
      <div className="oc-modal-head">
        <h3 className="oc-serif-title oc-serif-sm">Dose details</h3>
        <button type="button" className="oc-square-btn" aria-label="Close" onClick={onClose}>
          <Icon name="Close" size={16} />
        </button>
      </div>
      <div className="oc-sheet-body">
        <div className="oc-sheet-med">
          <span className="oc-sheet-art">
            <FormArt form={dose.med.form} className="oc-sheet-svg" />
          </span>
          <span>
            <span className="oc-dose-name">{dose.med.name}</span>
            <span className="oc-block">
              <OutcomeBadge outcome={rec?.outcome} pending={isPending(dose)} />
            </span>
          </span>
        </div>
        <dl className="oc-facts-list">
          {rows.map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
          {rec ? (
            <div>
              <dt>Recorded</dt>
              <dd>
                {rec.by} · {rec.at}
              </dd>
            </div>
          ) : null}
        </dl>

        {canRecord ? (
          <div className="oc-record">
            <p className="oc-field-label">Record outcome</p>
            <div className="oc-choices">
              {OUTCOMES.map((o) => (
                <button key={o.value} type="button" className="oc-choice" aria-pressed={choice === o.value} onClick={() => setChoice(o.value)}>
                  {o.label}
                </button>
              ))}
            </div>
          </div>
        ) : null}
        {result ? (
          <p className="oc-2 oc-result" role="status">
            Saved.{" "}
            {rec?.outcome === "taken"
              ? ""
              : result.rule
                ? `“${result.rule.name}” matched: ${result.rule.actions.map(actionText).join(", ")}. It’s been added to Reviews.`
                : "No rule matched, so there’s no follow-up."}
          </p>
        ) : null}
      </div>
      <div className="oc-modal-foot">
        <span />
        {canRecord ? (
          <button
            type="button"
            className="oc-btn oc-btn-brand oc-btn-lg"
            disabled={!choice}
            onClick={() => choice && setResult({ rule: live.record(dose.day, dose.med.id, dose.slot, choice) })}
          >
            Save
          </button>
        ) : (
          <button type="button" className="oc-btn oc-btn-muted oc-btn-lg" onClick={onClose}>
            Done
          </button>
        )}
      </div>
    </div>
  );
}
