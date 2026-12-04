import fs from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { ArticleHeader, ArticleLayout, Figure, NextProject, Section } from "@/components/article/blocks";
import { BeforeAfter } from "@/components/article/BeforeAfter";
import { RdShell } from "@/components/redesign/RdShell";

/*
 * Onarvo Care: a self-initiated look back at the medication flow Eniola designed for Onarvo Care.
 * Not shipped, no metrics. Source: Eniola's notes (Dec 2026). Nothing here goes beyond them.
 */

export const metadata: Metadata = {
  title: "Onarvo Care case study",
  description:
    "Revisiting the medication history workflow I built for Onarvo Care in 2022, and how I would rethink its problems today.",
  alternates: { canonical: "/onarvo-care" },
};

const img = (file: string) => `/images/onarvo-care/${file}`;
/** The screen's path once it's exported to /public/images/onarvo-care, otherwise undefined (shows a placeholder). */
const ready = (file: string) =>
  fs.existsSync(path.join(process.cwd(), "public/images/onarvo-care", file)) ? img(file) : undefined;
/** Old screens are 16:10, new ones slightly wider. Pairs share this frame, so each loses only a sliver of margin. */
const PAIR_RATIO = "2576 / 1570";
/** One side of a before/after pair. */
const side = (file: string, alt: string) => ({ src: ready(file), alt, file: img(file) });

const toc = [
  { id: "context", label: "Context" },
  { id: "audit", label: "What I'd change" },
  { id: "overview", label: "Patient overview" },
  { id: "prescribing", label: "Adding a medication" },
  { id: "monitoring", label: "Monitoring" },
  { id: "follow-up", label: "Rules and reviews" },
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
            { label: "Role", value: "Product designer" },
            { label: "Project", value: "Self-initiated redesign" },
            { label: "Focus", value: "Medication management" },
          ]}
        />

        <Figure
          src={img("new-overview.png")}
          alt="The redesigned medication overview for one patient: allergies, health conditions, care contacts, a medication summary and recent activity"
          width={2576}
          height={1530}
          priority
        />

        <Section id="context" title="A look back at my own work">
          <p>
            Onarvo builds software for care companies. Alongside Onarvo Desk, I designed the medication tools in Onarvo
            Care, which care managers and carers use every day.
          </p>
          <p>
            This isn&rsquo;t a shipped project. I went back to the medication flow I designed then and asked what I
            would change with what I know now. There are no metrics here, only the old screens, the new ones and the
            reasoning between them.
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
            <li>Tables were text only, so telling a cream from a tablet meant reading every row.</li>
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
          <BeforeAfter
            ratio={PAIR_RATIO}
            before={side("old-medical-tab.png", "The old medical tab with its three cards")}
            after={side("new-overview.png", "The new overview, with pending reviews and recent activity")}
            caption="Before: three cards. After: what needs attention first."
          />
        </Section>

        <Section id="prescribing" title="Adding a medication in three steps">
          <p>
            I split the long form into three steps: medication details, schedule and support, then review and add.
            Each step asks one kind of question, so a care manager thinks about the drug, then how and when it&rsquo;s
            given, then checks it all once, instead of facing every field together.
          </p>
          <BeforeAfter
            ratio={PAIR_RATIO}
            before={side("old-add-medication-form.png", "The old add medication form")}
            after={side("new-form-details.png", "Step 1 of the new form, medication details")}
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
          <Figure
            src={img("new-prescription-detail.png")}
            alt="Prescription details for Amlodipine: a tablet illustration with strength, form, route and status, beside the record, schedule and administration details"
            width={2576}
            height={1531}
            caption="The drug type first, then the details."
          />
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
          <BeforeAfter
            ratio={PAIR_RATIO}
            before={side("old-monitoring-grid.png", "The old monthly monitoring grid with status codes")}
            after={side("new-calendar.png", "The new calendar with a day selected and its doses listed")}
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
          <Figure
            src={img("new-rules.png")}
            alt="Rule builder: when an outcome is recorded, if the outcome is Not taken for any medication, notify the care manager in-app. If no rule matches, there is no follow-up."
            width={2576}
            height={1535}
            caption="Rules run top to bottom; the first match decides."
          />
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
