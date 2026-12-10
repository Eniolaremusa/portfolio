"use client";

import { PATIENT, shortDate } from "./data";
import { Icon } from "./icons";
import { OutcomeBadge, medName, type Live } from "./OnarvoLive";

export function Overview({ live }: { live: Live }) {
  const pending = live.reviews.filter((r) => r.status === "pending");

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
        <div className="oc-label oc-label-row">
          <span>Reviews</span>
          <button type="button" className="oc-quiet-link" onClick={() => live.go("reviews")}>
            View more
            <Icon name="AltArrowRight" size={14} />
          </button>
        </div>
        {pending.length ? (
          <ul className="oc-review-list">
            {pending.slice(0, 2).map((v) => (
              <li key={v.id}>
                <button type="button" className="oc-review" onClick={() => live.go("reviews")}>
                  <span className="oc-review-top">
                    <span className="oc-dose-name">{medName(live.meds, v.medId)}</span>
                    <OutcomeBadge outcome={v.outcome} />
                  </span>
                  <span className="oc-2 oc-block">
                    {v.rule} · {v.assignee} · {shortDate(v.day)}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="oc-2">Nothing waiting for review.</p>
        )}

        <p className="oc-label oc-label-gap">Recent activity</p>
        <ul className="oc-recent">
          {live.activity.slice(0, 4).map((a) => (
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
