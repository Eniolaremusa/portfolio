"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { CHANNELS, OUTCOMES, RECIPIENTS, ruleShadows, type Action, type Condition, type Rule, type RuleShadow } from "./data";
import { GripIcon, Icon } from "./icons";
import { Select, type Live } from "./OnarvoLive";

const uid = () => Math.random().toString(36).slice(2, 9);

export function Rules({ live }: { live: Live }) {
  const reduce = useReducedMotion();
  const [save, setSave] = useState<"idle" | "saving" | "saved">("saved");
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const commit = (rules: Rule[]) => {
    live.setRules(rules);
    setSave("saving");
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setSave("saved"), 600);
  };
  const update = (id: string, patch: Partial<Rule>) => commit(live.rules.map((r) => (r.id === id ? { ...r, ...patch } : r)));

  const medOptions = [{ value: "any", label: "Any medication" }, ...live.meds.map((m) => ({ value: m.id, label: m.name }))];
  const shadows = ruleShadows(live.rules, live.meds.map((m) => m.id));
  const moveAbove = (id: string, beforeId: string) => {
    const moving = live.rules.find((x) => x.id === id)!;
    const rest = live.rules.filter((x) => x.id !== id);
    const at = rest.findIndex((x) => x.id === beforeId);
    commit([...rest.slice(0, at), moving, ...rest.slice(at)]);
  };
  const outcomeOptions = [{ value: "any", label: "Any outcome" }, ...OUTCOMES.filter((o) => o.value !== "taken")];

  return (
    <div className="oc-rules">
      <div className="oc-rules-top">
        <p className="oc-2">Rules run from top to bottom. The first match determines what happens.</p>
        <p className="oc-3" role="status" aria-live="polite">
          {save === "saving" ? "Saving…" : "Saved"}
        </p>
      </div>

      <div className="oc-canvas">
        <div className="oc-node oc-node-cap">
          <span className="oc-node-icon">
            <Icon name="ClipboardCheck" size={16} />
          </span>
          When an outcome is recorded
        </div>
        <span className="oc-wire" aria-hidden>
          <i />
        </span>

        <AnimatePresence initial={false}>
          {live.rules.map((r, i) => (
            <motion.div
              key={r.id}
              layout={!reduce}
              initial={reduce ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? undefined : { opacity: 0, scale: 0.98, transition: { duration: 0.15 } }}
              transition={{ duration: 0.25, ease: [0.23, 1, 0.32, 1] }}
              className="oc-rule-wrap"
            >
              <RuleCard
                rule={r}
                index={i}
                count={live.rules.length}
                shadow={shadows[i]}
                onMoveAbove={(beforeId) => moveAbove(r.id, beforeId)}
                medOptions={medOptions}
                outcomeOptions={outcomeOptions}
                onChange={(patch) => update(r.id, patch)}
                onDelete={() => commit(live.rules.filter((x) => x.id !== r.id))}
                onMove={(by) => {
                  const next = [...live.rules];
                  [next[i], next[i + by]] = [next[i + by], next[i]];
                  commit(next);
                }}
              />
              <span className="oc-wire" aria-hidden />
            </motion.div>
          ))}
        </AnimatePresence>

        <button
          type="button"
          className="oc-btn oc-btn-brand"
          onClick={() =>
            commit([
              ...live.rules,
              {
                id: uid(),
                name: "New rule",
                enabled: true,
                conditions: [{ id: uid(), join: "and", field: "outcome", value: "not-observed" }],
                actions: [{ id: uid(), kind: "notify", to: "Care Manager", via: "In-app" }],
              },
            ])
          }
        >
          Add rule
        </button>
        <span className="oc-wire" aria-hidden />

        <div className="oc-node oc-node-end">
          <div className="oc-node-row">
            <span className="oc-node-icon" data-tone="done">
              <Icon name="Check" size={14} />
            </span>
            No follow-up
          </div>
          <p className="oc-2">If no rule matches.</p>
        </div>
      </div>
    </div>
  );
}

function RuleCard({
  rule: r,
  index,
  count,
  shadow,
  onMoveAbove,
  medOptions,
  outcomeOptions,
  onChange,
  onDelete,
  onMove,
}: {
  rule: Rule;
  index: number;
  count: number;
  shadow: RuleShadow | null;
  onMoveAbove: (beforeId: string) => void;
  medOptions: { value: string; label: string }[];
  outcomeOptions: { value: string; label: string }[];
  onChange: (patch: Partial<Rule>) => void;
  onDelete: () => void;
  onMove: (by: -1 | 1) => void;
}) {
  const setCond = (id: string, patch: Partial<Condition>) =>
    onChange({ conditions: r.conditions.map((c) => (c.id === id ? { ...c, ...patch } : c)) });
  const setAction = (id: string, patch: Partial<Action>) => onChange({ actions: r.actions.map((a) => (a.id === id ? { ...a, ...patch } : a)) });

  return (
    <div className="oc-rule" data-off={!r.enabled || undefined}>
      <div className="oc-rule-head">
        <span className="oc-grip" aria-hidden>
          <GripIcon />
        </span>
        <input className="oc-rule-name" value={r.name} aria-label="Rule name" onChange={(e) => onChange({ name: e.target.value })} />
        {count > 1 ? (
          <span className="oc-move">
            <button type="button" aria-label="Move up" disabled={index === 0} onClick={() => onMove(-1)}>
              <Icon name="AltArrowLeft" size={13} className="oc-rot90" />
            </button>
            <button type="button" aria-label="Move down" disabled={index === count - 1} onClick={() => onMove(1)}>
              <Icon name="AltArrowRight" size={13} className="oc-rot90" />
            </button>
          </span>
        ) : null}
        <button type="button" role="switch" aria-checked={r.enabled} aria-label={`${r.name} on`} className="oc-switch" onClick={() => onChange({ enabled: !r.enabled })}>
          <span />
        </button>
        <button type="button" className="oc-square-btn" aria-label={`Delete ${r.name}`} onClick={onDelete}>
          <Icon name="TrashBinTrash" size={16} />
        </button>
      </div>

      {shadow ? (
        <div className="oc-rule-warn" role="status">
          <p>
            {shadow.byId
              ? shadow.coveredByOne
                ? `This rule won't run. Rule ${shadow.byIndex} already covers these conditions.`
                : "This rule won't run. Earlier rules already cover these conditions."
              : "This rule won't run. No outcome can match these conditions."}
          </p>
          {shadow.byId ? (
            <button type="button" onClick={() => onMoveAbove(shadow.byId)}>
              Move above Rule {shadow.byIndex}
            </button>
          ) : null}
        </div>
      ) : null}

      <div className="oc-rule-sec">
        {r.conditions.map((c, i) => (
          <div key={c.id} className="oc-clause">
            {i === 0 ? (
              <span className="oc-kw">If</span>
            ) : (
              <button
                type="button"
                className="oc-join"
                aria-label={`Join: ${c.join}. Switch to ${c.join === "and" ? "or" : "and"}`}
                onClick={() => setCond(c.id, { join: c.join === "and" ? "or" : "and" })}
              >
                {c.join}
              </button>
            )}
            <Select
              label="Field"
              value={c.field}
              onChange={(field) => setCond(c.id, { field, value: "any" })}
              options={[
                { value: "outcome", label: "Outcome" },
                { value: "medication", label: "Medication" },
              ]}
            />
            <span className="oc-is">is</span>
            <Select
              label="Value"
              value={c.value}
              onChange={(value) => setCond(c.id, { value })}
              options={c.field === "outcome" ? outcomeOptions : medOptions}
            />
            <button
              type="button"
              className="oc-x"
              aria-label="Remove condition"
              onClick={() => onChange({ conditions: r.conditions.filter((x) => x.id !== c.id) })}
            >
              <Icon name="Close" size={14} />
            </button>
          </div>
        ))}
        <button
          type="button"
          className="oc-add-line"
          onClick={() => onChange({ conditions: [...r.conditions, { id: uid(), join: "and", field: "medication", value: "any" }] })}
        >
          + Add condition
        </button>
      </div>

      <div className="oc-rule-sec">
        {r.actions.map((a, i) => (
          <div key={a.id} className="oc-clause">
            <span className="oc-kw">{i === 0 ? "Then" : "and"}</span>
            <Select
              label="Action"
              value={a.kind}
              onChange={(kind) => setAction(a.id, { kind })}
              options={[
                { value: "notify", label: "Notify" },
                { value: "review", label: "Assign review" },
              ]}
            />
            {a.kind === "review" ? <span className="oc-is">to</span> : null}
            <Select label="Recipient" value={a.to} onChange={(to) => setAction(a.id, { to })} options={RECIPIENTS.map((x) => ({ value: x, label: x }))} />
            {a.kind === "notify" ? (
              <>
                <span className="oc-is">by</span>
                <Select label="Channel" value={a.via} onChange={(via) => setAction(a.id, { via })} options={CHANNELS.map((x) => ({ value: x, label: x }))} />
              </>
            ) : null}
            {r.actions.length > 1 ? (
              <button type="button" className="oc-x" aria-label="Remove action" onClick={() => onChange({ actions: r.actions.filter((x) => x.id !== a.id) })}>
                <Icon name="Close" size={14} />
              </button>
            ) : null}
          </div>
        ))}
      </div>
      <div className="oc-rule-sec oc-rule-foot">
        <button
          type="button"
          className="oc-add-line"
          onClick={() => onChange({ actions: [...r.actions, { id: uid(), kind: "notify", to: "GP", via: "Email" }] })}
        >
          + Add action
        </button>
      </div>
    </div>
  );
}
