"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useState } from "react";
import { FormArt } from "./art";
import { PATIENT, SLOT_TIME, formLabel, monthDay, shortDate, type Med, type MedStatus } from "./data";
import { Icon } from "./icons";
import { Select, StatusBadge, downloadCsv, type Live } from "./OnarvoLive";

export const scheduleText = (m: Med) =>
  m.slots.length === 0 ? "As needed" : m.slots.length === 2 ? "Twice daily" : "Daily";
const timesText = (m: Med) => (m.slots.length ? m.slots.map((s) => SLOT_TIME[s]).join(", ") : "When needed");
const span = (m: Med) => `${monthDay(m.start)} – now`;

export function Prescriptions({ live }: { live: Live }) {
  const reduce = useReducedMotion();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<"all" | MedStatus>("all");
  const [sort, setSort] = useState<"alpha-asc" | "alpha-desc" | "start-newest">("alpha-asc");
  const open = live.meds.find((m) => m.id === live.openId) ?? null;

  const rows = live.meds
    .filter((m) => status === "all" || m.status === status)
    .filter((m) => `${m.name} ${m.strength} ${m.form} ${m.route}`.toLowerCase().includes(query.trim().toLowerCase()))
    .sort((a, b) =>
      sort === "alpha-desc" ? b.name.localeCompare(a.name) : sort === "start-newest" ? b.start.localeCompare(a.start) : a.name.localeCompare(b.name),
    );

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && live.setOpenId(null);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, live]);

  return (
    <div>
      <div className="oc-toolbar">
        <label className="oc-search">
          <Icon name="Magnifier" size={15} />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search items" aria-label="Search medications" />
        </label>
        <span className="oc-toolbar-end">
          <Select
            label="Filter by status"
            icon="Filter"
            value={status}
            onChange={setStatus}
            options={[
              { value: "all", label: "Status" },
              { value: "active", label: "Active" },
              { value: "paused", label: "Paused" },
              { value: "discontinued", label: "Discontinued" },
            ]}
          />
          <Select
            label="Sort"
            value={sort}
            onChange={setSort}
            options={[
              { value: "alpha-asc", label: "A–Z" },
              { value: "alpha-desc", label: "Z–A" },
              { value: "start-newest", label: "Newest" },
            ]}
          />
          <button
            type="button"
            className="oc-btn"
            onClick={() =>
              downloadCsv("prescriptions.csv", [
                ["Medication", "Strength", "Form", "Route", "Schedule", "Start", "Status"],
                ...live.meds.map((m) => [m.name, m.strength, formLabel(m.form), m.route, scheduleText(m), m.start, m.status]),
              ])
            }
          >
            Export
          </button>
          <button type="button" className="oc-btn oc-btn-brand" onClick={live.openAdd}>
            Add prescription
          </button>
        </span>
      </div>

      <div className="oc-table-wrap">
        <table className="oc-table">
          <caption className="oc-sr">Medications recorded for {PATIENT.name}</caption>
          <thead>
            <tr>
              <th scope="col">Medication</th>
              <th scope="col">Strength</th>
              <th scope="col">Form</th>
              <th scope="col">Route</th>
              <th scope="col">Schedule</th>
              <th scope="col">Start - End</th>
              <th scope="col">Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={7} className="oc-table-empty">
                  No medications match these filters.
                </td>
              </tr>
            ) : (
              rows.map((m) => (
                <tr
                  key={m.id}
                  tabIndex={0}
                  aria-label={`View details for ${m.name}`}
                  onClick={() => live.setOpenId(m.id)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      live.setOpenId(m.id);
                    }
                  }}
                >
                  <th scope="row">{m.name}</th>
                  <td>{m.strength}</td>
                  <td>{formLabel(m.form)}</td>
                  <td>{m.route}</td>
                  <td>{scheduleText(m)}</td>
                  <td>{span(m)}</td>
                  <td>
                    <StatusBadge status={m.status} />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <AnimatePresence>
        {open ? (
          <motion.div
            key="modal"
            className="oc-modal-scrim"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={(e) => e.target === e.currentTarget && live.setOpenId(null)}
          >
            <motion.div
              className="oc-modal"
              role="dialog"
              aria-label="Prescription details"
              initial={reduce ? false : { opacity: 0, scale: 0.97, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={reduce ? undefined : { opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
            >
              <Detail med={open} live={live} />
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

function Detail({ med: m, live }: { med: Med; live: Live }) {
  const groups: [string, [string, string][]][] = [
    [
      "Medication",
      [
        ["Strength", m.strength],
        ["Form", formLabel(m.form)],
        ["Route", m.route],
      ],
    ],
    [
      "Record",
      [
        ["Source", m.source],
        ["Created", `${shortDate(m.start)}, ${m.createdBy}`],
      ],
    ],
    [
      "Schedule",
      [
        ["Schedule", scheduleText(m)],
        ["Times", timesText(m)],
        ["Start – end", span(m)],
      ],
    ],
    [
      "Administration",
      [
        ["Prescribed amount", m.amount],
        ["Support", m.support],
        ["Instructions", m.instructions],
        ["Site", m.site ?? "Not needed"],
      ],
    ],
  ];

  return (
    <>
      <div className="oc-modal-head">
        <h3 className="oc-serif-title">Prescription details</h3>
        <button type="button" className="oc-square-btn" aria-label="Close" onClick={() => live.setOpenId(null)}>
          <Icon name="Close" size={16} />
        </button>
      </div>
      <div className="oc-modal-body">
        <div className="oc-rx-card">
          <span className="oc-person-chip">
            <span className="oc-mini-avatar">{PATIENT.initials}</span>
            {PATIENT.name}
            <span className="oc-3">{PATIENT.age}</span>
          </span>
          <FormArt form={m.form} className="oc-rx-art" />
          <p className="oc-rx-name">{m.name}</p>
          <p className="oc-2">
            {m.strength} · {formLabel(m.form)} · {m.route}
          </p>
          <StatusBadge status={m.status} />
        </div>
        <div className="oc-rx-facts">
          {groups.map(([title, rows]) => (
            <section key={title}>
              <h4>{title}</h4>
              <dl>
                {rows.map(([k, v]) => (
                  <div key={k}>
                    <dt>{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
            </section>
          ))}
        </div>
      </div>
      <div className="oc-modal-foot">
        <button
          type="button"
          className="oc-btn"
          onClick={() =>
            downloadCsv(`${m.name.toLowerCase()}.csv`, [
              ["Field", "Value"],
              ...groups.flatMap(([, rows]) => rows),
            ])
          }
        >
          Export
        </button>
        <span className="oc-foot-btns">
          {m.status === "discontinued" ? (
            <button type="button" className="oc-btn oc-btn-brand oc-btn-lg" onClick={() => live.setStatus(m.id, "active")}>
              Restart
            </button>
          ) : (
            <>
              <button type="button" className="oc-btn oc-btn-muted oc-btn-lg" onClick={() => live.setStatus(m.id, "discontinued")}>
                Discontinue
              </button>
              <button
                type="button"
                className="oc-btn oc-btn-brand oc-btn-lg"
                onClick={() => live.setStatus(m.id, m.status === "paused" ? "active" : "paused")}
              >
                {m.status === "paused" ? "Resume" : "Pause"}
              </button>
            </>
          )}
        </span>
      </div>
    </>
  );
}
