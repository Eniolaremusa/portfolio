import type { Metadata } from "next";
import { ArticleHeader, ArticleLayout, Figure, NextProject, Section, Stats } from "@/components/article/blocks";
import { BeforeAfter } from "@/components/article/BeforeAfter";
import { FigureTabs } from "@/components/article/FigureTabs";
import { RdShell } from "@/components/redesign/RdShell";

/*
 * CBF Flo: three challenges, each told as the decision behind it.
 * Sources: data/cbf-flo-v2.ts, data/cbf-flo.ts and Eniola's notes (Dec 2026). Nothing here goes beyond them.
 */

export const metadata: Metadata = {
  title: "CBF Flo case study",
  description:
    "Turning a cleaning business methodology into software for independent cleaning companies. Estimates in 15 minutes instead of up to an hour.",
  alternates: { canonical: "/cbf-flo" },
};

const img = (file: string) => `/images/cbf-flo new/${file}`;

const toc = [
  { id: "context", label: "Context" },
  { id: "system", label: "One job, three roles" },
  { id: "automation", label: "Automation, not redesign" },
  { id: "scheduling", label: "Reliable scheduling" },
  { id: "pricing", label: "Readable pricing" },
  { id: "outcomes", label: "Outcomes" },
];

export default function CbfFloPage() {
  return (
    <RdShell dock={false}>
      <ArticleLayout toc={toc}>
        <ArticleHeader
          title="CBF Flo"
          deck="Turning one founder's cleaning business methodology into software that independent cleaning companies run their operations on."
          meta={[
            { label: "Role", value: "Founding product designer" },
            { label: "Team", value: "Founder and 2 engineers" },
            { label: "Timeline", value: "6 months, 2025" },
          ]}
        />

        <Figure
          src={img("CBF HERO.png")}
          alt="CBF Flo business overview dashboard with forecast revenue, service breakdowns and appointment status"
          width={1920}
          height={1074}
          priority
        />

        <Section id="context" title="A methodology, but no product">
          <p>
            The founder had built a community of cleaning business owners who followed her way of running a business.
            Flo was meant to turn those principles into software they could adopt.
          </p>
          <p>
            There was no product, brief or documentation when I joined. I defined the scope with the founder, then
            interviewed three people who ran the work day to day: in sales, scheduling and finance.
          </p>
          <p>
            We scoped the first release around a single path: one customer, from first call to payroll. Anything off
            that path waited, including inventory, social media, deeper finance and AI features.
          </p>
          <Figure
            src={img("Product strategy web.png")}
            alt="Scope comparison: Phase 1 covers lead intake through payroll; Phase 2 holds inventory, social media, deeper finance and AI"
            width={1224}
            height={720}
            caption="What made the first release, and what waited."
          />
        </Section>

        <Section id="system" title="Every job passes through three people">
          <p>
            Sales prices the job, scheduling assigns it, and finance turns the visit into a payment and a paycheck. I
            designed the flow for each role so the handoffs between them connected.
          </p>
          <FigureTabs
            label="Workflow by role"
            width={1782}
            height={1008}
            plain
            tabs={[
              {
                label: "Sales",
                src: img("sales flow.png"),
                alt: "Sales flow: a lead call, Zillow fills property details, pricing fills from the property data, and the estimate goes to the lead to sign. Without Zillow data it falls back to manual entry.",
                note: "Zillow fills property details; the model sets the price.",
              },
              {
                label: "Scheduling",
                src: img("schedule flow.png"),
                alt: "Scheduling flow: a customer without an appointment is assigned through the appointment form or the map, both showing the best matched cleaners with projected metrics.",
                note: "Each matched cleaner shows the impact before assignment.",
              },
              {
                label: "Finance",
                src: img("Finance flow.png"),
                alt: "Finance flow: completed appointments are validated and batched to QuickBooks; declined charges start an automated reminder sequence; unvalidated appointments are rejected.",
                note: "Visits batch to QuickBooks; failed charges get reminders.",
              },
            ]}
          />
          <p>The three decisions that mattered most came from sales, scheduling and pricing.</p>
        </Section>

        <Section id="automation" title="The workflow was fine. The manual work wasn't.">
          <p>
            An estimate took 30 to 60 minutes. Before pricing could even start, sales spent around ten minutes looking
            up square footage, rooms and storeys for each property.
          </p>
          <p>
            I went into the sales interview expecting to restructure the workflow. Talking it through, I realised the
            steps were in the right order. The problem was how much of it was typed by hand.
          </p>
          <p>
            That changed the brief from redesign to automation. We integrated Zillow, so entering an address fills in
            the property details. When Zillow has no record, the same form opens for manual entry, so a sales call
            never stalls.
          </p>
          <BeforeAfter
            labels={["Zillow found it", "No Zillow data"]}
            before={{ src: img("Property data 1.png"), alt: "Estimate form filled from Zillow: Zestimate, year built, property type and a photo of the house, next to estimated pricing" }}
            after={{ src: img("Property data 2.png"), alt: "The same estimate form with no Zillow data: the address, empty room counts, a floor type picker and a map, ready for manual entry" }}
            caption="One form, whether Zillow finds the property or not."
          />
        </Section>

        <Section id="scheduling" title="Scheduling decisions are only as good as the numbers behind them">
          <p>
            Assigning a cleaner means weighing roughly eight things at once, from drive time and capacity to
            efficiency and pay. The data existed, but schedulers still made the call from memory, and bad assignments
            surfaced on the morning of the job.
          </p>
          <p>
            So each cleaner&rsquo;s card shows what an assignment would change, not just where things stand today.
          </p>
          <Figure
            src={img("Operational data.png")}
            alt="Before and after cleaner cards. After adds projected efficiency, drive time, capacity, revenue and payroll beside the current values"
            width={1568}
            height={1261}
            caption="Current values beside the projected impact of the job."
          />
          <p>
            Projections are only useful if they&rsquo;re right. While testing the rankings, I found the system scored a
            cleaner&rsquo;s efficiency for one appointment in isolation, ignoring the rest of their day. Scores were being
            recalculated without that context, so the rankings couldn&rsquo;t be trusted.
          </p>
          <p>
            It wasn&rsquo;t an interface problem, and nothing on screen would have revealed it. I flagged it so efficiency
            would account for a cleaner&rsquo;s whole day, which is the context a scheduler actually needs.
          </p>
          <p>
            Schedulers also ask different questions at different moments: where everyone is, who has room, what&rsquo;s
            booked. We gave them a map view, an availability view, a calendar view and a collapsible scheduling matrix.
            On the map, staff can save the filters they apply most often instead of rebuilding them each morning.
          </p>
          <Figure
            src={img("same filter 1.png")}
            alt="Scheduling map with numbered routes for each cleaner, a Save view button, and a panel of route metrics"
            width={2000}
            height={1302}
            caption="The map view, with saved filters and route metrics."
          />
        </Section>

        <Section id="pricing" title="Colour was a usability decision, not decoration">
          <p>
            Two people could quote the same job differently, because the pricing rules lived in their heads. We moved
            them into a master pricing model the business configures once, and every estimate is calculated from it.
          </p>
          <p>
            Consistency produced a wide, dense table. I grouped it by colour so staff could scan it, recognise where
            they were, and remember the layout from one visit to the next.
          </p>
          <p>
            Stakeholders pushed back at first. More colour felt wrong for a serious business tool. I walked them
            through what the grouping did for the people using it every day, and they came round. The colour was doing
            a job.
          </p>
          <Figure
            src={img("Moving pricing.png")}
            alt="Square-foot pricing table with ranges, storeys, bedrooms and bathrooms mapped to hours and base rates, with each service frequency in its own colour"
            width={2512}
            height={1260}
            caption="Each service frequency has its own colour band."
          />
        </Section>

        <Section id="outcomes" title="Outcomes">
          <p>
            We built an internal tool to track how Flo performed, and collected feedback directly from the people using
            it.
          </p>
          <Stats
            items={[
              { value: "15–20 min", label: "To create an estimate, down from 30 to 60. Up to 66% faster." },
              { value: "20%", label: "Fewer pricing errors and less rework." },
              { value: "20%", label: "Fewer same-day reassignments." },
              { value: "1–2 hrs", label: "Per payroll cycle, down from several hours." },
            ]}
          />
          <p>
            The pattern across all three: the information already existed. The work was making it reliable and usable
            at the moment someone had to decide.
          </p>
        </Section>

        <NextProject
          href="/onarvo-care"
          title="Onarvo Care"
          summary="Revisiting the medication flow I designed for a home care platform."
        />
      </ArticleLayout>
    </RdShell>
  );
}
