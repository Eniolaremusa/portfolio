import type { Metadata } from "next";
import { ArticleHeader, ArticleLayout, NextProject, Section } from "@/components/article/blocks";
import { LiveFigure } from "@/components/case-study/onarvo-live/LiveFigure";
import { RdShell } from "@/components/redesign/RdShell";

/*
 * Onarvo Care: a self-initiated look back at the medication flow Eniola designed for Onarvo Care.
 * The redesign is not shipped and has no metrics. Role, scale and the review-time outcome are from Eniola's audit notes (Dec 2026).
 */

export const metadata: Metadata = {
  title: "Onarvo Care case study",
  description:
    "Revisiting the medication history workflow I built for Onarvo Care in 2022, and how I would rethink its problems today.",
  alternates: { canonical: "/onarvo-care" },
};

const img = (file: string) => `/images/onarvo-care/${file}`;
/** The 2022 screens, all 2576 × 1610. The redesigned screens are a live, clickable copy of the app. */
const old = (file: string, alt: string) => ({ src: img(file), alt, width: 2576, height: 1610 });

const toc = [
  { id: "context", label: "Context" },
  { id: "audit", label: "What I'd change" },
  { id: "overview", label: "Patient overview" },
  { id: "prescribing", label: "Adding a medication" },
  { id: "monitoring", label: "Monitoring" },
  { id: "follow-up", label: "Rules and reviews" },
  { id: "considered", label: "Risks and trade-offs" },
  { id: "looking-back", label: "Looking back" },
];

export default function OnarvoCarePage() {
  return (
    <RdShell dock={false}>
      <ArticleLayout toc={toc}>
        <ArticleHeader
          title="Onarvo Care"
          deck="Revisiting the medication history workflow I built for Onarvo Care in 2022, and how I would rethink its problems today."
          meta={[
            { label: "Role", value: "Design lead (2022)" },
            { label: "Project", value: "Platform redesign" },
            { label: "Focus", value: "Medication management" },
          ]}
        />

        <LiveFigure label="Onarvo Care, medication overview" start="overview" />

        <Section id="context" title="A look back at my own work">
          <p>
            Onarvo builds software for care companies. In 2022 I was design lead on Onarvo Care, the product care
            managers and carers use every day, and it supported more than 30 caregivers. I designed its medication
            tools. Once teams were using them, reviewing a patient&rsquo;s medication came down to a matter of
            minutes.
          </p>
          <p>
            It worked, but it had limits I can see more clearly now. So I went back to the medication flow and asked
            what I would change today. Every screen below is the redesign, and you can click through it. Where
            there&rsquo;s an original to compare, a toggle switches to the 2022 version. The redesign uses a made-up patient and sample data, dated as if
            today.
          </p>
        </Section>

        <Section id="audit" title="What I would change about the original">
          <p>
            The original lived in one tab with three cards: medical information, medication schedule and medication
            monitoring. Looking at it again, four things stood out.
          </p>
          <ul>
            <li>Nothing told a care manager what needed attention. They had to open each card to find out.</li>
            <li>
              Adding a medication meant one long form: drug, support required, type, dose, route, frequency, timing,
              first dose and visits, all at once.
            </li>
            <li>
              Monitoring was a monthly grid with a column for every day. It scrolled sideways, squeezed statuses into
              codes like n/v, n/b and n/t, and recorded a missed dose without doing anything about it.
            </li>
          </ul>
        </Section>

        <Section id="overview" title="Start with what needs attention">
          <p>
            Medication now opens on an overview: the patient, their NHS number, known allergies, health conditions, care
            contacts, pending reviews and recent activity. Everything from the old medical information card lives here.
          </p>
          <p>
            A care manager can see how the patient is doing, and whether anything is waiting on them, before opening a
            single prescription.
          </p>
          <p>
            &ldquo;Needs attention&rdquo; has one meaning here: a review that is still open, which is a recorded dose a
            rule caught that nobody has signed off yet. The latest two sit at the top right, with the rest a click
            away. Everything else on the overview is reference, there for when it&rsquo;s needed.
          </p>
          <LiveFigure
            label="Onarvo Care, patient overview"
            start="overview"
            before={old("old-medical-tab.png", "The old medical tab with its three cards")}
            caption="Before: three cards. After: what needs attention first."
          />
        </Section>

        <Section id="prescribing" title="Adding a medication in three steps">
          <p>
            I split the long form into three steps: medication details, schedule and support, then review and add.
            Each step asks one kind of question, so a care manager thinks about the drug, then how and when it&rsquo;s
            given, then checks it all once, instead of facing every field together.
          </p>
          <LiveFigure
            label="Onarvo Care, adding a prescription"
            start="prescriptions"
            adding
            before={old("old-add-medication-form.png", "The old add medication form")}
            caption="Before: one long form. After: one kind of question per step."
          />
          <p>A few details let the form do more of the work:</p>
          <ul>
            <li>Uploading a prescription or doctor&rsquo;s note fills in the details.</li>
            <li>Medication forms are chosen from visuals rather than read from a list.</li>
            <li>
              Creams, injections and anything else with an application site open a body map, so the site is recorded
              precisely.
            </li>
          </ul>
          <p>
            The prescriptions table now shows strength, form, route, schedule, dates and status. Opening a prescription
            shows a visual of the drug type above its details, so &ldquo;Amlodipine, tablet, active&rdquo; reads at a
            glance.
          </p>
          <LiveFigure label="Onarvo Care, prescriptions" start="prescriptions" caption="The drug type first, then the details." />
        </Section>

        <Section id="monitoring" title="Monitoring by day, not by grid">
          <p>
            The monthly grid was the part I most wanted to redo. A month of narrow columns meant sideways scrolling, and
            statuses shortened to codes that had to be decoded.
          </p>
          <p>
            I replaced it with a calendar. Each day shows how many medications are due. Picking a day lists every dose
            with its name, dosage, type, time and status, and any dose opens for details or edits. A list view shows
            the same doses week by week.
          </p>
          <LiveFigure
            label="Onarvo Care, monitoring"
            start="monitoring"
            before={old("old-monitoring-grid.png", "The old monthly monitoring grid with status codes")}
            caption="Before: a month of narrow columns. After: one day at a time."
          />
        </Section>

        <Section id="follow-up" title="A missed dose should lead somewhere">
          <p>
            The original recorded that a dose was not taken, not observed or missed because there was no visit. Then
            it stopped. I added three things so a missed dose leads to a decision.
          </p>
          <ul>
            <li>
              <strong>Rules</strong> set what happens when a dose is not taken, not observed or missed: notify a
              manager, the patient&rsquo;s doctor or their next of kin.
            </li>
            <li>
              <strong>Reviews</strong> collect every rule that fires. A manager checks what happened, closes it if all
              is well, or escalates it.
            </li>
            <li>
              <strong>Activity</strong> logs who changed what on a patient&rsquo;s medication, so the team and the
              system stay accountable.
            </li>
          </ul>
          <LiveFigure label="Onarvo Care, rules" start="rules" caption="Rules run top to bottom; the first match decides." />
          <p>If a rule can never run because one above it catches the same doses first, it says so and offers to move up.</p>
          <p>
            Reviews are where a rule&rsquo;s work lands. Each one shows the medication, the dose that was missed, who
            recorded it and which rule sent it there. The manager writes what happened and what was done, then marks
            it reviewed. The recorded outcome stays as it was, so the history is never rewritten, and the note sits
            beside it for whoever looks next.
          </p>
          <LiveFigure
            label="Onarvo Care, reviews"
            start="reviews"
            caption="Every missed dose a rule catches ends up here until someone signs it off."
          />
        </Section>

        <Section id="considered" title="Risks and trade-offs">
          <p>Rules act on health events, sometimes by telling people outside the care team. That brings risks the design has to answer.</p>
          <ul>
            <li>
              <strong>Consent and privacy.</strong> A message to a GP or next of kin shares health information outside the
              care company. Under UK GDPR that needs a lawful basis, and for family, consent recorded on the patient&rsquo;s
              record. Without it, the next-of-kin action wouldn&rsquo;t be available.
            </li>
            <li>
              <strong>Alert fatigue.</strong> Every rule that fires creates a review. If the rules are too broad,
              managers get a queue they learn to ignore. Repeat misses for the same medication should group into one
              review rather than pile up.
            </li>
          </ul>
        </Section>

        <Section id="looking-back" title="Looking back">
          <p>
            Most of what I changed is clearer screens: an overview, a shorter form, a calendar. The bigger change is what
            happens after a dose is recorded. The original kept a record. The redesign helps a care manager act on it.
          </p>
        </Section>

        <NextProject
          href="/applatch"
          title="Applatch"
          summary="Kids earn screen time by learning. Parents keep control."
        />
      </ArticleLayout>
    </RdShell>
  );
}
