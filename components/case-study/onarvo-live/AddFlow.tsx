"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useState } from "react";
import { BodyMap, FormArt, regionLabel, regionsFor } from "./art";
import {
  FORMS,
  FREQUENCIES,
  PATIENT,
  ROUTES,
  ROUTES_FOR_FORM,
  SITE_FORMS,
  SOURCES,
  SUGGESTED_ROUTE,
  SUPPORT,
  SUPPORT_HELP,
  TODAY,
  UNITS,
  formLabel,
  iso,
  parse,
  shortDate,
  type Form,
  type Slot,
} from "./data";
import { Icon, type IconName } from "./icons";
import { Select, type Live } from "./OnarvoLive";

const STEPS: { label: string; icon: IconName }[] = [
  { label: "Medication Details", icon: "Pill" },
  { label: "Schedule & Support", icon: "Calendar" },
  { label: "Review & Add", icon: "ClipboardCheck" },
];
/** Allergy groups, so a related drug is caught too. */
const ALLERGY_MATCH: Record<string, string[]> = {
  Penicillin: ["penicillin", "amoxicillin", "flucloxacillin", "co-amoxiclav"],
  Metronidazole: ["metronidazole", "flagyl"],
};
const SITE_ROUTES = new Set(["Topical", "Subcutaneous", "Intramuscular", "Transdermal"]);
const amountFor = (f: Form) =>
  ({ tablet: "1 tablet", capsule: "1 capsule", liquid: "5 ml", cream: "A thin layer", injection: "1 injection", inhaler: "2 puffs", patch: "1 patch" })[f];
const TOMORROW = (() => {
  const d = parse(TODAY);
  return iso(new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1));
})();

interface Draft {
  name: string;
  form: Form | "";
  strength: string;
  unit: string;
  route: string;
  site: string;
  view: "front" | "back";
  source: string;
  frequency: (typeof FREQUENCIES)[number];
  slot: Slot;
  amount: string;
  support: (typeof SUPPORT)[number];
  instructions: string;
}

const START: Draft = {
  name: "Colecalciferol",
  form: "injection",
  strength: "",
  unit: "",
  route: "Intramuscular",
  site: "back-right-buttock",
  view: "back",
  source: SOURCES[0],
  frequency: "Daily",
  slot: "am",
  amount: "",
  support: "Administer",
  instructions: "",
};

export function AddFlow({ live, onClose }: { live: Live; onClose: () => void }) {
  const reduce = useReducedMotion();
  const [step, setStep] = useState(0);
  const [d, setD] = useState<Draft>(START);
  const [tried, setTried] = useState(false);
  const set = (patch: Partial<Draft>) => setD((x) => ({ ...x, ...patch }));

  const needsSite = (d.form && SITE_FORMS.has(d.form)) || SITE_ROUTES.has(d.route);
  const errors = {
    name: !d.name.trim() ? "Enter the medication name." : "",
    form: !d.form ? "Choose a form." : "",
    strength: !d.strength.trim() ? "Enter a strength." : !d.unit ? "Choose a unit." : "",
    site: needsSite && !d.site ? "Choose where it's given." : "",
  };
  const valid = !Object.values(errors).some(Boolean);
  const allergy = Object.entries(ALLERGY_MATCH).find(([, words]) => words.some((w) => d.name.toLowerCase().includes(w)))?.[0];

  function pickForm(form: Form) {
    const keep = ROUTES_FOR_FORM[form].includes(d.route);
    set({ form, route: keep ? d.route : SUGGESTED_ROUTE[form], site: "", amount: "" });
  }

  /** Steps can be visited in any order. Only adding checks the details, and sends you back to fix them. */
  function add() {
    if (!valid || !d.form) {
      setTried(true);
      setStep(0);
      return;
    }
    live.addMed({
      id: `${d.name.toLowerCase().replace(/\W+/g, "-")}-${Date.now()}`,
      name: d.name.trim().replace(/^\w/, (c) => c.toUpperCase()),
      strength: `${d.strength} ${d.unit}`,
      form: d.form,
      route: d.route,
      slots: d.frequency === "As needed" ? [] : d.frequency === "Twice daily" ? ["am", "pm"] : [d.slot],
      amount: d.amount || amountFor(d.form),
      instructions: d.instructions || "As prescribed.",
      site: needsSite ? regionLabel(d.site) : undefined,
      support: d.support,
      source: d.source,
      start: TOMORROW,
      status: "active",
      createdBy: "You",
    });
  }

  const show = (k: keyof typeof errors) => (tried ? errors[k] : "");

  return (
    <div className="oc-add">
      <div className="oc-add-head">
        <h3 className="oc-serif-title">Add a new prescription</h3>
        <button type="button" className="oc-square-btn" aria-label="Close" onClick={onClose}>
          <Icon name="Close" size={16} />
        </button>
      </div>

      <div className="oc-add-body">
        <ol className="oc-steps" aria-label="Steps">
          {STEPS.map((s, i) => (
            <li key={s.label}>
              <button
                type="button"
                aria-current={i === step ? "step" : undefined}
                onClick={() => setStep(i)}
              >
                <Icon name={s.icon} size={17} />
                {s.label}
              </button>
            </li>
          ))}
        </ol>

        <div className="oc-add-main">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={step}
              className="oc-fields"
              initial={reduce ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? undefined : { opacity: 0, transition: { duration: 0.1 } }}
              transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
            >
              {step === 0 ? (
                <>
                  <div className="oc-field">
                    <label className="oc-field-label" htmlFor="oc-name">
                      Medication name
                    </label>
                    <span className="oc-input-icon" data-error={show("name") ? "" : undefined}>
                      <Icon name="Magnifier" size={16} />
                      <input id="oc-name" value={d.name} placeholder="Search medications" onChange={(e) => set({ name: e.target.value })} />
                    </span>
                    {show("name") ? <p className="oc-error">{errors.name}</p> : null}
                    {allergy ? (
                      <p className="oc-error">
                        {PATIENT.name} is allergic to {allergy.toLowerCase()}. Check with the prescriber.
                      </p>
                    ) : null}
                  </div>

                  <div className="oc-field">
                    <p className="oc-field-label">Select medication form</p>
                    <div className="oc-form-stage">
                      <AnimatePresence mode="popLayout" initial={false}>
                        <motion.span
                          key={d.form || "none"}
                          className="oc-form-art"
                          initial={reduce ? false : { opacity: 0, scale: 0.92 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={reduce ? undefined : { opacity: 0, scale: 0.96 }}
                          transition={{ type: "spring", duration: 0.35, bounce: 0.15 }}
                        >
                          {d.form ? <FormArt form={d.form} className="oc-form-svg" /> : <span className="oc-3">Choose a form below</span>}
                        </motion.span>
                      </AnimatePresence>
                    </div>
                    <div className="oc-choices" role="radiogroup" aria-label="Medication form">
                      {FORMS.map((f) => (
                        <button key={f.value} type="button" role="radio" aria-checked={d.form === f.value} className="oc-choice" onClick={() => pickForm(f.value)}>
                          {f.label}
                        </button>
                      ))}
                    </div>
                    {show("form") ? <p className="oc-error">{errors.form}</p> : null}
                  </div>

                  <div className="oc-row2">
                    <div className="oc-field">
                      <label className="oc-field-label" htmlFor="oc-strength">
                        Strength
                      </label>
                      <input
                        id="oc-strength"
                        className="oc-input"
                        inputMode="decimal"
                        value={d.strength}
                        placeholder="0"
                        data-error={tried && !d.strength.trim() ? "" : undefined}
                        onChange={(e) => set({ strength: e.target.value })}
                      />
                    </div>
                    <div className="oc-field">
                      <span className="oc-field-label">Unit</span>
                      <Select
                        className="oc-select-field"
                        label="Unit"
                        value={d.unit}
                        onChange={(unit) => set({ unit })}
                        options={[{ value: "", label: "select" }, ...UNITS.map((u) => ({ value: u, label: u }))]}
                      />
                    </div>
                  </div>
                  {show("strength") ? <p className="oc-error oc-error-up">{errors.strength}</p> : null}

                  <div className="oc-field">
                    <p className="oc-field-label">Route of administration</p>
                    <div className="oc-choices oc-routes" role="radiogroup" aria-label="Route of administration">
                      {(d.form ? ROUTES_FOR_FORM[d.form] : ROUTES).map((r) => (
                        <button
                          key={r}
                          type="button"
                          role="radio"
                          aria-checked={d.route === r}
                          className="oc-choice"
                          onClick={() => set({ route: r, site: SITE_ROUTES.has(r) ? d.site : "" })}
                        >
                          {r}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="oc-field">
                    <span className="oc-field-label">Where did these medication instructions come from?</span>
                    <Select className="oc-select-field" label="Source" value={d.source} onChange={(source) => set({ source })} options={SOURCES.map((s) => ({ value: s, label: s }))} />
                  </div>

                  {needsSite ? (
                    <div className="oc-field">
                      <span className="oc-field-label">Where is this applied or given?</span>
                      <Select
                        className="oc-select-field"
                        label="Application site"
                        value={d.site}
                        onChange={(site) => set({ site, view: site.startsWith("back") ? "back" : site ? "front" : d.view })}
                        options={[{ value: "", label: "select" }, ...regionsFor().map((r) => ({ value: r.id, label: `${r.label}${r.view === "back" ? ", back" : ""}` }))]}
                      />
                      {show("site") ? <p className="oc-error">{errors.site}</p> : null}
                    </div>
                  ) : null}
                </>
              ) : step === 1 ? (
                <>
                  <div className="oc-field">
                    <p className="oc-field-label">How often</p>
                    <div className="oc-choices">
                      {FREQUENCIES.map((f) => (
                        <button key={f} type="button" className="oc-choice" aria-pressed={d.frequency === f} onClick={() => set({ frequency: f })}>
                          {f}
                        </button>
                      ))}
                    </div>
                  </div>
                  {d.frequency === "Daily" ? (
                    <div className="oc-field">
                      <p className="oc-field-label">Time</p>
                      <div className="oc-choices">
                        {(["am", "pm"] as Slot[]).map((s) => (
                          <button key={s} type="button" className="oc-choice" aria-pressed={d.slot === s} onClick={() => set({ slot: s })}>
                            {s === "am" ? "8:00 am" : "6:00 pm"}
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : null}
                  <div className="oc-row2">
                    <div className="oc-field">
                      <label className="oc-field-label" htmlFor="oc-amount">
                        Amount per dose
                      </label>
                      <input id="oc-amount" className="oc-input" value={d.amount} placeholder={d.form ? amountFor(d.form) : ""} onChange={(e) => set({ amount: e.target.value })} />
                    </div>
                    <div className="oc-field">
                      <label className="oc-field-label" htmlFor="oc-start">
                        Start date
                      </label>
                      <input id="oc-start" className="oc-input" value={shortDate(TOMORROW)} readOnly />
                    </div>
                  </div>
                  <div className="oc-field">
                    <p className="oc-field-label">Support required</p>
                    <div className="oc-choices">
                      {SUPPORT.map((s) => (
                        <button key={s} type="button" className="oc-choice" aria-pressed={d.support === s} onClick={() => set({ support: s })}>
                          {s}
                        </button>
                      ))}
                    </div>
                    <p className="oc-hint">{SUPPORT_HELP[d.support]}.</p>
                  </div>
                  <div className="oc-field">
                    <label className="oc-field-label" htmlFor="oc-instr">
                      Instructions
                    </label>
                    <textarea
                      id="oc-instr"
                      className="oc-input oc-textarea"
                      rows={3}
                      value={d.instructions}
                      placeholder="What the carer should know"
                      onChange={(e) => set({ instructions: e.target.value })}
                    />
                  </div>
                </>
              ) : (
                <>
                  <dl className="oc-facts-list oc-review-sum">
                    {(
                      [
                        ["Medication", d.name.trim() ? [d.name, d.strength && `${d.strength} ${d.unit}`].filter(Boolean).join(" ") : ""],
                        ["Form", d.form ? formLabel(d.form) : ""],
                        ["Route", d.route],
                        ...(needsSite ? [["Site", regionLabel(d.site)]] : []),
                        ["Source", d.source],
                        ["Schedule", d.frequency === "Daily" ? `Daily, ${d.slot === "am" ? "8:00 am" : "6:00 pm"}` : d.frequency === "Twice daily" ? "8:00 am and 6:00 pm" : "As needed"],
                        ["Amount", d.amount || (d.form ? amountFor(d.form) : "")],
                        ["Support", d.support],
                        ["Starts", shortDate(TOMORROW)],
                        ...(d.instructions ? [["Instructions", d.instructions]] : []),
                      ] as [string, string][]
                    ).map(([k, v]) => (
                      <div key={k}>
                        <dt>{k}</dt>
                        <dd className={v.trim() ? undefined : "oc-3"}>{v.trim() || "Not set"}</dd>
                      </div>
                    ))}
                  </dl>
                  {!valid ? <p className="oc-hint">Some medication details are missing. Fill them in before adding.</p> : null}
                  <p className={allergy ? "oc-error" : "oc-hint"}>
                    {allergy
                      ? `${PATIENT.name} is allergic to ${allergy.toLowerCase()}. Check with the prescriber before adding.`
                      : `Checked against known allergies (${PATIENT.allergies.join(", ")}). None match.`}
                  </p>
                </>
              )}

              <div className="oc-step-btns">
                {step > 0 ? (
                  <button type="button" className="oc-btn oc-btn-muted oc-btn-lg" onClick={() => setStep(step - 1)}>
                    Back
                  </button>
                ) : null}
                {step < 2 ? (
                  <button type="button" className="oc-btn oc-btn-brand oc-btn-lg" onClick={() => setStep(step + 1)}>
                    Continue
                  </button>
                ) : (
                  <button type="button" className="oc-btn oc-btn-brand oc-btn-lg" onClick={add}>
                    Add prescription
                  </button>
                )}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        <aside className="oc-side-panel" aria-label={needsSite ? "Application site" : "Medication preview"}>
          {needsSite ? (
            <>
              <div className="oc-side-panel-head">
                <span>
                  <span className="oc-dose-name oc-block">Application site</span>
                  <span className="oc-2 oc-small">{step === 0 ? "Tap a region, or choose from the list in the form." : "Selected site for this medication."}</span>
                </span>
                <span className="oc-view-toggle" aria-label="Body view">
                  {(["front", "back"] as const).map((v) => (
                    <button key={v} type="button" aria-current={d.view === v || undefined} onClick={() => set({ view: v })}>
                      {v === "front" ? "Front" : "Back"}
                    </button>
                  ))}
                </span>
              </div>
              <div className="oc-map" data-readonly={step !== 0 || undefined}>
                <BodyMap view={d.view} value={d.site} onChange={(site) => set({ site: site === d.site ? "" : site })} />
              </div>
              <p className="oc-map-foot">
                {d.site ? (
                  <>
                    <span className="oc-2">Selected · </span>
                    {regionLabel(d.site)}
                  </>
                ) : (
                  <span className="oc-2">No site selected</span>
                )}
              </p>
            </>
          ) : (
            <div className="oc-preview">
              {d.form ? <FormArt form={d.form} className="oc-preview-svg" /> : null}
              <p className="oc-rx-name">{d.name || "New medication"}</p>
              <p className="oc-2">{[d.strength && `${d.strength} ${d.unit}`, d.form && formLabel(d.form), d.route].filter(Boolean).join(" · ")}</p>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
