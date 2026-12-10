/*
 * Demo data for the live Onarvo Care prototype on the case study page.
 * One fictional patient. "Today" is fixed so the calendar always reads the same.
 */

export type Form = "tablet" | "capsule" | "liquid" | "cream" | "injection" | "inhaler" | "patch";
export type Outcome = "taken" | "not-taken" | "not-observed" | "no-visit";
export type Slot = "am" | "pm";
export type MedStatus = "active" | "paused" | "discontinued";

export interface Med {
  id: string;
  name: string;
  strength: string;
  form: Form;
  route: string;
  /** Doses by visit. Empty for as-needed (PRN) medication. */
  slots: Slot[];
  amount: string;
  instructions: string;
  site?: string;
  support: string;
  source: string;
  /** First day it's given, as yyyy-mm-dd */
  start: string;
  status: MedStatus;
  createdBy: string;
}

export const FORMS: { value: Form; label: string }[] = [
  { value: "tablet", label: "Tablet" },
  { value: "capsule", label: "Capsule" },
  { value: "liquid", label: "Liquid" },
  { value: "cream", label: "Cream" },
  { value: "injection", label: "Injection" },
  { value: "inhaler", label: "Inhaler" },
  { value: "patch", label: "Patch" },
];
export const formLabel = (f: Form) => FORMS.find((x) => x.value === f)!.label;

export const ROUTES = ["Oral", "Topical", "Subcutaneous", "Intramuscular", "Inhalation", "Transdermal", "Rectal", "Vaginal", "Other"];
export const ROUTES_FOR_FORM: Record<Form, string[]> = {
  tablet: ["Oral", "Rectal", "Vaginal", "Other"],
  capsule: ["Oral", "Rectal", "Vaginal", "Other"],
  liquid: ["Oral", "Topical", "Rectal", "Inhalation", "Other"],
  cream: ["Topical", "Rectal", "Vaginal", "Other"],
  injection: ["Subcutaneous", "Intramuscular", "Other"],
  inhaler: ["Inhalation", "Other"],
  patch: ["Transdermal", "Other"],
};
export const SUGGESTED_ROUTE: Record<Form, string> = {
  tablet: "Oral",
  capsule: "Oral",
  liquid: "Oral",
  cream: "Topical",
  injection: "Subcutaneous",
  inhaler: "Inhalation",
  patch: "Transdermal",
};
/** Forms that are always given at a site on the body. */
export const SITE_FORMS = new Set<Form>(["cream", "injection", "patch"]);
export const UNITS = ["mg", "mcg", "g", "ml", "IU", "%"];
export const SOURCES = ["Prescription or written prescriber instruction", "Hospital discharge letter", "Pharmacy label", "Verbal instruction"];

export const OUTCOMES: { value: Outcome; label: string }[] = [
  { value: "taken", label: "Taken" },
  { value: "not-taken", label: "Not taken" },
  { value: "not-observed", label: "Not observed" },
  { value: "no-visit", label: "No visit" },
];
export const outcomeLabel = (o: Outcome) => OUTCOMES.find((x) => x.value === o)!.label;

export const SLOT_TIME: Record<Slot, string> = { am: "8:00 am", pm: "6:00 pm" };
export const SLOT_GROUP: Record<Slot, string> = { am: "Morning", pm: "Evening" };

export const PATIENT = {
  name: "Margaret Hale",
  initials: "MH",
  age: 78,
  sex: "Female",
  nhs: "485 777 3456",
  allergies: ["Metronidazole", "Penicillin"],
  conditions: ["Diabetes", "High blood pressure"],
  contacts: [
    { name: "Dr Jane Smith", role: "General practitioner" },
    { name: "Tom Hale", role: "Next of kin" },
  ],
};

export const MEDS: Med[] = [
  {
    id: "amlodipine",
    name: "Amlodipine",
    strength: "5 mg",
    form: "tablet",
    route: "Oral",
    slots: ["am"],
    amount: "1 tablet",
    instructions: "Take one tablet in the morning.",
    support: "Prompt",
    source: "Manual entry",
    start: "2026-11-02",
    status: "active",
    createdBy: "Care Manager",
  },
  {
    id: "ramipril",
    name: "Ramipril",
    strength: "5 mg",
    form: "capsule",
    route: "Oral",
    slots: ["am"],
    amount: "1 capsule",
    instructions: "Take one capsule in the morning.",
    support: "Prompt",
    source: "Manual entry",
    start: "2026-11-02",
    status: "active",
    createdBy: "Care Manager",
  },
  {
    id: "vitamin-d",
    name: "Vitamin D",
    strength: "1,000 IU",
    form: "tablet",
    route: "Oral",
    slots: ["am"],
    amount: "1 tablet",
    instructions: "One tablet daily with food.",
    support: "Prompt",
    source: "Hospital discharge letter",
    start: "2026-11-02",
    status: "active",
    createdBy: "Emma Wilson",
  },
  {
    id: "enoxaparin",
    name: "Enoxaparin",
    strength: "40 mg",
    form: "injection",
    route: "Subcutaneous",
    slots: ["pm"],
    amount: "1 injection",
    instructions: "Inject once daily. Rotate sides of the abdomen.",
    site: "Abdomen, front",
    support: "Administer",
    source: "Hospital discharge letter",
    start: "2026-11-02",
    status: "active",
    createdBy: "Emma Wilson",
  },
  {
    id: "paracetamol",
    name: "Paracetamol",
    strength: "500 mg",
    form: "tablet",
    route: "Oral",
    slots: [],
    amount: "1–2 tablets",
    instructions: "When needed for pain, at least 4 hours apart. No more than 8 in 24 hours.",
    support: "Assist",
    source: "Manual entry",
    start: "2026-11-02",
    status: "active",
    createdBy: "Care Manager",
  },
];

/* ---------- Dates ---------- */

/** The demo's today: Monday 7 December 2026, after the morning visit. */
export const TODAY = "2026-12-07";
export const iso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const parse = (s: string) => {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
};
export const longDay = (s: string) => parse(s).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });
export const shortDate = (s: string) => parse(s).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
export const monthDay = (s: string) => parse(s).toLocaleDateString("en-GB", { month: "short", day: "numeric" });

/* ---------- Dose records ---------- */

export interface DoseRecord {
  outcome: Outcome;
  by: string;
  at: string;
}
export const doseKey = (day: string, medId: string, slot: Slot) => `${day}|${medId}|${slot}`;

/** What didn't go to plan before today. Everything else was taken. */
const EXCEPTIONS: Record<string, Outcome> = {
  [doseKey("2026-11-19", "ramipril", "am")]: "not-observed",
  [doseKey("2026-12-02", "vitamin-d", "am")]: "not-observed",
  [doseKey("2026-12-03", "enoxaparin", "pm")]: "no-visit",
  [doseKey("2026-12-05", "ramipril", "am")]: "not-taken",
  [doseKey("2026-12-06", "amlodipine", "am")]: "not-taken",
};
const CARERS: Record<Slot, string[]> = { am: ["Sarah James", "Fatima Ali"], pm: ["Luke Dalton", "Fatima Ali"] };

/** The recorded outcome of a dose, or undefined if it's still to come. */
export function seededRecord(day: string, medId: string, slot: Slot): DoseRecord | undefined {
  if (day > TODAY || (day === TODAY && slot === "pm")) return undefined;
  const n = parse(day).getDate();
  const outcome = EXCEPTIONS[doseKey(day, medId, slot)] ?? "taken";
  const by = CARERS[slot][n % 2];
  const at = slot === "am" ? `8:${String(4 + ((n * 7) % 20)).padStart(2, "0")} am` : `6:${String(6 + ((n * 5) % 18)).padStart(2, "0")} pm`;
  return { outcome, by, at };
}

/* ---------- Rules ---------- */

export const RECIPIENTS = ["Care Manager", "GP", "Next of kin"] as const;
export const CHANNELS = ["In-app", "Email", "SMS"] as const;

export interface Condition {
  id: string;
  join: "and" | "or";
  field: "outcome" | "medication";
  value: string; // an outcome, a med id, or "any"
}
export interface Action {
  id: string;
  kind: "notify" | "review";
  to: (typeof RECIPIENTS)[number];
  via: (typeof CHANNELS)[number];
}
export interface Rule {
  id: string;
  name: string;
  enabled: boolean;
  conditions: Condition[];
  actions: Action[];
}

export const RULES: Rule[] = [
  {
    id: "r1",
    name: "Missed dose",
    enabled: true,
    conditions: [
      { id: "c1", join: "and", field: "outcome", value: "not-taken" },
      { id: "c2", join: "and", field: "medication", value: "any" },
    ],
    actions: [{ id: "x1", kind: "notify", to: "Care Manager", via: "In-app" }],
  },
  {
    id: "r2",
    name: "Missed visit",
    enabled: true,
    conditions: [{ id: "c3", join: "and", field: "outcome", value: "no-visit" }],
    actions: [
      { id: "x2", kind: "notify", to: "Care Manager", via: "In-app" },
      { id: "x3", kind: "notify", to: "Next of kin", via: "SMS" },
    ],
  },
];

/** Whether one rule catches a dose. Clauses are read left to right. */
export function ruleMatches(r: Rule, outcome: Outcome, medId: string) {
  if (!r.enabled || r.conditions.length === 0) return false;
  let result = false;
  r.conditions.forEach((c, i) => {
    const hit = c.value === "any" || (c.field === "outcome" ? c.value === outcome : c.value === medId);
    result = i === 0 ? hit : c.join === "and" ? result && hit : result || hit;
  });
  return result;
}

/** The first rule that matches, top to bottom. */
export function matchRule(rules: Rule[], outcome: Outcome, medId: string) {
  return rules.find((r) => ruleMatches(r, outcome, medId));
}

export type RuleShadow = { byId: string; byIndex: number; coveredByOne: boolean };

/**
 * For each rule, whether it can never run: every dose it could catch is caught by an earlier rule first,
 * or no dose can match it at all. Same check as the Onarvo app.
 */
export function ruleShadows(rules: Rule[], medIds: string[]): (RuleShadow | null)[] {
  return rules.map((rule, index) => {
    if (!rule.enabled) return null;
    const ids = new Set(medIds);
    rule.conditions.forEach((c) => {
      if (c.field === "medication" && c.value !== "any") ids.add(c.value);
    });
    const open = { ...rule, enabled: true };
    const cases: [Outcome, string][] = [];
    OUTCOMES.forEach(({ value }) => ids.forEach((id) => ruleMatches(open, value, id) && cases.push([value, id])));
    if (cases.length === 0) return { byId: "", byIndex: 0, coveredByOne: false };
    const earlier = rules.slice(0, index).filter((r) => r.enabled);
    if (!cases.every(([o, m]) => earlier.some((r) => ruleMatches(r, o, m)))) return null;
    const hits = earlier.filter((r) => cases.some(([o, m]) => ruleMatches(r, o, m)));
    const covered = hits.filter((r) => cases.every(([o, m]) => ruleMatches(r, o, m)));
    const by = covered[0] ?? hits[0];
    return by ? { byId: by.id, byIndex: rules.indexOf(by) + 1, coveredByOne: covered.length > 0 } : null;
  });
}

/* ---------- Reviews and activity ---------- */

export interface Review {
  id: string;
  medId: string;
  day: string;
  slot: Slot;
  outcome: Outcome;
  rule: string;
  assignee: string;
  recordedBy: string;
  status: "pending" | "reviewed";
  note: string;
}

export const REVIEWS: Review[] = [
  { id: "v1", medId: "amlodipine", day: "2026-12-06", slot: "am", outcome: "not-taken", rule: "Missed dose", assignee: "Care Manager", recordedBy: "Fatima Ali", status: "pending", note: "" },
  { id: "v2", medId: "ramipril", day: "2026-12-05", slot: "am", outcome: "not-taken", rule: "Missed dose", assignee: "Care Manager", recordedBy: "Sarah James", status: "pending", note: "" },
  {
    id: "v3",
    medId: "enoxaparin",
    day: "2026-12-03",
    slot: "pm",
    outcome: "no-visit",
    rule: "Missed visit",
    assignee: "Care Manager",
    recordedBy: "Luke Dalton",
    status: "reviewed",
    note: "Carer's car broke down. Extra visit at 8:15 pm, dose given.",
  },
];

export interface Activity {
  id: string;
  text: string;
  when: string;
}

export const ACTIVITY: Activity[] = [
  { id: "a1", text: "Sarah James recorded Amlodipine 5 mg as taken.", when: "2h" },
  { id: "a2", text: "Fatima Ali recorded Amlodipine 5 mg as not taken.", when: "1d" },
  { id: "a3", text: "Sarah James recorded Ramipril 5 mg as not taken.", when: "2d" },
  { id: "a4", text: "Emma Wilson updated the schedule for Amlodipine 5 mg.", when: "3d" },
  { id: "a5", text: "Care Manager marked the missed visit on 3 Dec as reviewed.", when: "3d" },
  { id: "a6", text: "Luke Dalton recorded Enoxaparin 40 mg as no visit.", when: "4d" },
  { id: "a7", text: "Emma Wilson updated Margaret Hale's health history.", when: "1w" },
];

export const SUPPORT = ["Prompt", "Assist", "Administer"] as const;
export const SUPPORT_HELP: Record<(typeof SUPPORT)[number], string> = {
  Prompt: "The carer reminds them to take it",
  Assist: "The carer helps them take it",
  Administer: "The carer gives it",
};
export const FREQUENCIES = ["Daily", "Twice daily", "As needed"] as const;

/** "Care Manager notified in-app", "review assigned to GP" */
export const actionText = (a: Action) =>
  a.kind === "review" ? `review assigned to ${a.to}` : `${a.to} notified ${a.via === "In-app" ? "in-app" : a.via === "SMS" ? "by SMS" : "by email"}`;
