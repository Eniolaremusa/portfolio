"use client";

import { useState } from "react";
import { PATIENT, SLOT_TIME, outcomeLabel, shortDate, type Review } from "./data";
import { OutcomeBadge, medName, type Live } from "./OnarvoLive";

export function Reviews({ live }: { live: Live }) {
  const [filter, setFilter] = useState<"pending" | "reviewed">("pending");
  const [openId, setOpenId] = useState<string | null>(null);
  const shown = live.reviews.filter((r) => r.status === filter);
  const open = shown.find((r) => r.id === openId) ?? null;

  return (
    <div className="oc-reviews" data-open={open ? "" : undefined}>
      <div className="oc-toolbar">
        <span className="oc-seg" role="group" aria-label="Review status">
          {(["pending", "reviewed"] as const).map((s) => (
            <button
              key={s}
              type="button"
              aria-pressed={filter === s}
              onClick={() => {
                setFilter(s);
                setOpenId(null);
              }}
            >
              {s === "pending" ? "Pending" : "Reviewed"}
            </button>
          ))}
        </span>
      </div>

      {shown.length === 0 ? (
        <div className="oc-empty">
          <p className="oc-empty-title">{filter === "pending" ? "No reviews are waiting" : "Nothing has been marked reviewed"}</p>
          <p className="oc-2">
            {filter === "pending"
              ? "A review appears here when a rule flags a medication outcome."
              : "Reviewed items stay here. The recorded outcome is left as it was."}
          </p>
        </div>
      ) : (
        <div className="oc-reviews-grid">
          <ul className="oc-review-list" aria-label={filter === "pending" ? "Pending reviews" : "Reviewed items"}>
            {shown.map((v) => (
              <li key={v.id}>
                <button type="button" className="oc-review" aria-current={v.id === openId || undefined} onClick={() => setOpenId(v.id)}>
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
          {open ? <ReviewDetail key={open.id} v={open} live={live} onClose={() => setOpenId(null)} /> : null}
        </div>
      )}
    </div>
  );
}

function ReviewDetail({ v, live, onClose }: { v: Review; live: Live; onClose: () => void }) {
  const [note, setNote] = useState(v.note);
  return (
    <article className="oc-review-detail">
      <div className="oc-review-detail-head">
        <h4>Review detail</h4>
        <button type="button" className="oc-btn oc-btn-muted" onClick={onClose}>
          Cancel
        </button>
      </div>
      <div className="oc-card">
        <p className="oc-dose-name">{medName(live.meds, v.medId)}</p>
        <p className="oc-gap-sm">
          <OutcomeBadge outcome={v.outcome} />
        </p>
        <h5>Recorded outcome</h5>
        <dl className="oc-facts-list">
          <div>
            <dt>Client</dt>
            <dd>{PATIENT.name}</dd>
          </div>
          <div>
            <dt>Recorded</dt>
            <dd>
              {shortDate(v.day)}, {SLOT_TIME[v.slot]} · {v.recordedBy}
            </dd>
          </div>
          <div>
            <dt>Outcome</dt>
            <dd>{outcomeLabel(v.outcome)}</dd>
          </div>
        </dl>
        <p className="oc-2 oc-gap-sm">Marking this reviewed leaves the recorded outcome unchanged.</p>
        <hr />
        <h5>Follow-up</h5>
        <dl className="oc-facts-list">
          <div>
            <dt>Rule</dt>
            <dd>{v.rule}</dd>
          </div>
          <div>
            <dt>Assigned</dt>
            <dd>{v.assignee}</dd>
          </div>
        </dl>
        <label className="oc-field-label oc-gap" htmlFor={`${v.id}-note`}>
          Review note
        </label>
        <textarea
          id={`${v.id}-note`}
          className="oc-textarea"
          rows={3}
          value={note}
          readOnly={v.status === "reviewed"}
          placeholder="What happened, and what was done"
          onChange={(e) => setNote(e.target.value)}
        />
        {v.status === "pending" ? (
          <button
            type="button"
            className="oc-btn oc-btn-brand oc-gap"
            onClick={() => {
              live.markReviewed(v.id, note);
              onClose();
            }}
          >
            Mark reviewed
          </button>
        ) : null}
      </div>
    </article>
  );
}
