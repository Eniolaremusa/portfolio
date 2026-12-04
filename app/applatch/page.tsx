import type { Metadata } from "next";
import { ArticleHeader, ArticleLayout, NextProject, Phones, Section, Stats } from "@/components/article/blocks";
import { BeforeAfter } from "@/components/article/BeforeAfter";
import { RdShell } from "@/components/redesign/RdShell";

/*
 * Applatch: one app, two users who want opposite things. Three decisions, ordered child → both → parent,
 * ending on the one with a measured result. Sources: data/applatch.ts and the product screens. Nothing here
 * goes beyond them. Cut in the audit: unproven "kids wanted to return" headline, location tracking (no
 * decision behind it), parent-voice narration and screenshot scanning (cut features with no design story).
 */

export const metadata: Metadata = {
  title: "Applatch case study",
  description:
    "A parental-control app where children earn screen time by learning. Rebuilding onboarding around the parent lifted sign-up completion by 40%.",
  alternates: { canonical: "/applatch" },
};

const img = (file: string) => `/case study/Applatch/${file}`;
const shot = (file: string) => `/Preview overlay/Applatch/${file}`;

const toc = [
  { id: "context", label: "Context" },
  { id: "reading", label: "Quizzes before reading" },
  { id: "leaderboard", label: "A private leaderboard" },
  { id: "onboarding", label: "Parent-first onboarding" },
  { id: "outcomes", label: "Outcomes" },
];

export default function ApplatchPage() {
  return (
    <RdShell dock={false}>
      <ArticleLayout toc={toc}>
        <ArticleHeader
          title="Applatch"
          deck="A parental-control app where children earn screen time by learning, designed for two users who want opposite things."
          meta={[
            { label: "Role", value: "Founding product designer" },
            { label: "Team", value: "CTO, PM and 2 engineers" },
            { label: "Timeline", value: "14 months" },
          ]}
        />

        <Phones
          priority
          screens={[
            {
              src: shot("Profiles.png"),
              alt: "Parent view listing each child's device, with an option to add a new profile",
              width: 1440,
              height: 3200,
            },
            {
              src: shot("Gems.png"),
              alt: "Child's milestones screen showing 100 points and a sapphire gemstone reward",
              width: 720,
              height: 1688,
            },
          ]}
        />

        <Section id="context" title="Control for parents, a reason for kids">
          <p>
            I joined Applatch just after it pivoted from an adult productivity app to children&rsquo;s education. The
            existing visual direction was built for adults, so I reworked it into something more playful and
            accessible, then designed onboarding, learning, parental controls and rewards.
          </p>
          <p>
            Most parental-control apps only restrict. Applatch had to restrict responsibly and make that restriction
            feel earned: parents set the limits, and children unlock time by answering questions correctly. Every
            decision had to work for both of them.
          </p>
          <Phones
            screens={[
              {
                src: shot("Used Apps.png"),
                alt: "Content filtering screen where a parent chooses device restrictions such as denying app installs and in-app purchases",
                width: 1080,
                height: 2400,
              },
              {
                src: img("web/education.png"),
                alt: "Education screen explaining the rule: answer 10 questions correctly to unlock the device for 1 hour, 30 for 3 hours",
                width: 315,
                height: 600,
              },
            ]}
            caption="Parents set limits; ten correct answers unlock an hour."
          />
        </Section>

        <Section id="reading" title="A quiz that doesn't assume reading">
          <p>
            The obvious format was one multiple-choice quiz for every age. But text answers assume a child can read,
            and that would have shut out the youngest users, who are the least able to manage their own screen time.
          </p>
          <p>
            So questions adapt to age. Pre-readers pick from illustrated answers, older children get standard multiple
            choice, and every question has tap to listen, so reading is never what stands between a child and their
            time.
          </p>
          <Phones
            screens={[
              {
                src: shot("age 3-5.png"),
                alt: "Quiz for ages 3 to 5: 'A for Apple, B for Ball, C for?' with a tap-to-listen button and four illustrated food answers",
                width: 720,
                height: 1600,
              },
            ]}
            caption="Ages 3 to 5: picture answers, read aloud on tap."
          />
        </Section>

        <Section id="leaderboard" title="Hide the name, keep the leaderboard">
          <p>
            The leaderboard gave children a reason to keep going. Its first version showed each child&rsquo;s real name
            next to a photo they had uploaded. A group of parents testing before launch flagged it straight away: anyone
            could see who those children were.
          </p>
          <p>
            The quick fixes each broke something. Removing photos took away the personal touch, and removing the
            leaderboard took away the competition. Both solved privacy by deleting the reason the feature existed.
          </p>
          <p>
            Instead, children choose from default avatars, with no uploads, and names are masked after the first
            letters. Children still see where they rank, and nobody outside the family can tell who they are.
          </p>
          <BeforeAfter
            device="phone"
            ratio="328 / 600"
            before={{
              src: img("web/leaderboard-before.png"),
              alt: "Leaderboard showing full names such as Daniel and Stewart next to children's uploaded photos",
            }}
            after={{
              src: img("web/leaderboard-after.png"),
              alt: "The same leaderboard with names masked as Da**** and St***** and gemstone avatars in place of photos",
            }}
            caption="Same ranking, but names and faces stay private."
          />
        </Section>

        <Section id="onboarding" title="Onboarding starts with the parent">
          <p>
            At launch, setup began on the child&rsquo;s device. The child generated a pairing code, and the parent typed
            it into their own phone. It brought a wave of support calls. Parents didn&rsquo;t know which phone to
            start on, and pairing assumed more technical confidence than many of them had.
          </p>
          <p>
            We rebuilt onboarding to start on the parent&rsquo;s phone. The parent creates the account and the
            child&rsquo;s profile, then the child signs in and picks theirs. One question, &ldquo;Whose phone is
            this?&rdquo;, sets the path. Choosing the child&rsquo;s phone asks whether a profile already exists on the
            parent&rsquo;s phone, so nobody gets halfway through in the wrong order. A walkthrough video is there for
            parents who want more help.
          </p>
          <Phones
            screens={[
              {
                src: img("web/whose-phone.png"),
                alt: "'Whose phone is this?' screen with two options, I'm a parent and I'm a child, and a link to an onboarding video",
                width: 315,
                height: 600,
              },
              {
                src: img("web/child-device-modal.png"),
                alt: "Child's device confirmation: be sure to create a profile on the parent's device before creating a child account, with No, I haven't and Yes, I have buttons",
                width: 315,
                height: 600,
              },
            ]}
            caption="One question sets the path; the parent sets up first."
          />
          <p>Sign-up completion rose by 40% after the change.</p>
        </Section>

        <Section id="outcomes" title="Outcomes">
          <Stats
            items={[
              { value: "40%", label: "Higher sign-up completion after the onboarding rebuild." },
              { value: "3,000+", label: "Sign-ups in the first three weeks." },
              { value: "Winner", label: "Education and Training, UK Startup Awards." },
              { value: "Finalist", label: "BTA Awards UK, 2025." },
            ]}
          />
          <p>
            Each decision came from the same tension. The answers that held up kept both sides, control for the parent
            and a reason to take part for the child, instead of trading one away.
          </p>
        </Section>

        <NextProject
          href="/cbf-flo"
          title="CBF Flo"
          summary="Turning a cleaning business methodology into software that runs the business."
        />
      </ArticleLayout>
    </RdShell>
  );
}
