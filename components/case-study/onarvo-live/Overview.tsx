"use client";

import { PATIENT } from "./data";
import { Icon } from "./icons";
import type { Live } from "./OnarvoLive";

export function Overview({ live }: { live: Live }) {
  const active = live.meds.filter((m) => m.status === "active");
  const prn = active.filter((m) => m.slots.length === 0).length;
  const pending = live.reviews.filter((r) => r.status === "pending").length;

  return (
    <div className="oc-overview">
      <div className="oc-ov-left">
        <div className="oc-person">
          <span className="oc-avatar" aria-hidden>
            {PATIENT.name[0]}
          </span>
          <div className="oc-person-text">
            <p className="oc-person-name">{PATIENT.name}</p>
            <p className="oc-2">
              {PATIENT.sex} <span aria-hidden>•</span> {PATIENT.age} <span aria-hidden>•</span> NHS: {PATIENT.nhs}
            </p>
          </div>
          <button type="button" className="oc-square-btn" aria-label="Edit details">
            <Icon name="Pen" size={18} />
          </button>
        </div>

        <dl className="oc-facts">
          <div>
            <dt>Known allergies</dt>
            <dd>
              {PATIENT.allergies.map((a) => (
                <span key={a} className="oc-chip">
                  {a}
                </span>
              ))}
            </dd>
          </div>
          <div>
            <dt>Health conditions</dt>
            <dd>
              {PATIENT.conditions.map((c) => (
                <span key={c} className="oc-chip">
                  {c}
                </span>
              ))}
            </dd>
          </div>
        </dl>

        <p className="oc-label">Care contacts</p>
        <ul className="oc-contacts">
          {PATIENT.contacts.map((c) => (
            <li key={c.name}>
              <span className="oc-contact-name">{c.name}</span>
              <span className="oc-chip">{c.role}</span>
              <span className="oc-contact-icons">
                <button type="button" aria-label={`Call ${c.name}`}>
                  <Icon name="Phone" size={17} />
                </button>
                <button type="button" aria-label={`Email ${c.name}`}>
                  <Icon name="Letter" size={17} />
                </button>
              </span>
            </li>
          ))}
        </ul>
      </div>

      <div className="oc-ov-right">
        <p className="oc-label">Medication summary</p>
        <div className="oc-stats">
          <button type="button" className="oc-stat" onClick={() => live.go("prescriptions")}>
            <span>{active.length - prn}</span>
            <span className="oc-2">active medications</span>
          </button>
          <button type="button" className="oc-stat" onClick={() => live.go("prescriptions")}>
            <span>{prn}</span>
            <span className="oc-2">{prn === 1 ? "PRN" : "PRNs"}</span>
          </button>
        </div>
        {pending ? (
          <button type="button" className="oc-quiet-link" onClick={() => live.go("reviews")}>
            {pending} {pending === 1 ? "review" : "reviews"} waiting
            <Icon name="AltArrowRight" size={14} />
          </button>
        ) : null}

        <p className="oc-label oc-label-gap">Recent activity</p>
        <ul className="oc-recent">
          {live.activity.slice(0, 6).map((a) => (
            <li key={a.id}>
              <span>{a.text}</span>
              <span className="oc-3">{a.when}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
