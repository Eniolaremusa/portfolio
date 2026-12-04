import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CaseStudyLayout } from "@/components/case-study/CaseStudyLayout";
import { OnarvoDeskLayout } from "@/components/case-study/onarvo/OnarvoDeskLayout";
import { CaseStudyLayoutV2 } from "@/components/case-study/v2/CaseStudyLayoutV2";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { cbfFloV2 } from "@/data/cbf-flo-v2";
import { onarvoDesk } from "@/data/onarvo-desk";
import { caseStudySlugs, getCaseStudy, isHiddenCaseStudySlug } from "@/data";

interface CaseStudyPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return [...caseStudySlugs, cbfFloV2.slug, onarvoDesk.slug]
    .filter((slug, index, slugs) => slugs.indexOf(slug) === index)
    .filter((slug) => !isHiddenCaseStudySlug(slug))
    // /cbf-flo is now its own route (app/cbf-flo), the first editorial case study.
    .filter((slug) => slug !== cbfFloV2.slug)
    // /applatch is also its own editorial route (app/applatch).
    .filter((slug) => slug !== "applatch")
    .map((slug) => ({ slug }));
}

function getCaseStudyMeta(
  slug: string,
): { title: string; description: string; image?: string; imageAlt?: string } | null {
  if (isHiddenCaseStudySlug(slug)) return null;
  if (slug === cbfFloV2.slug) {
    return {
      title: `${cbfFloV2.title} case study`,
      description: `${cbfFloV2.hero.headline}. ${cbfFloV2.hero.intro}`,
      image: cbfFloV2.hero.heroImage,
      imageAlt: cbfFloV2.hero.heroAlt,
    };
  }
  if (slug === onarvoDesk.slug) {
    return {
      title: `${onarvoDesk.title} case study`,
      description: `${onarvoDesk.hero.headline}. ${onarvoDesk.description}`,
      image: onarvoDesk.hero.heroImage,
      imageAlt: onarvoDesk.hero.heroAlt,
    };
  }
  const study = getCaseStudy(slug);
  if (!study) return null;
  const hero = study.images.hero[0];
  return {
    title: `${study.title} case study`,
    description: study.headline
      ? `${study.headline} ${study.description}`
      : study.description,
    // Social platforms don't render SVG previews; fall back to the site image.
    image: hero && !hero.toLowerCase().endsWith(".svg") ? hero : undefined,
  };
}

export async function generateMetadata({
  params,
}: CaseStudyPageProps): Promise<Metadata> {
  const { slug } = await params;
  const meta = getCaseStudyMeta(slug);
  if (!meta) return {};
  const images = meta.image
    ? [{ url: encodeURI(meta.image), alt: meta.imageAlt ?? meta.title }]
    : [{ url: "/opengraph-image.png", alt: "Eniola Aigbokhaode — Product Designer" }];
  return {
    title: meta.title,
    description: meta.description,
    alternates: { canonical: `/${slug}` },
    openGraph: {
      type: "article",
      title: meta.title,
      description: meta.description,
      url: `/${slug}`,
      images,
    },
    twitter: {
      card: "summary_large_image",
      title: meta.title,
      description: meta.description,
      images,
    },
  };
}

function CaseStudyPlaceholder({ title }: { title: string }) {
  return (
    <section className="bg-light-bg px-page py-section pt-16 md:pt-hero-pt">
      <div className="mx-auto max-w-[1312px]">
        <h1 className="text-title">{title}</h1>
        <p className="text-body mt-6 text-text-on-light">
          Case study content is coming soon.
        </p>
      </div>
    </section>
  );
}

export default async function CaseStudyPage({ params }: CaseStudyPageProps) {
  const { slug } = await params;

  if (isHiddenCaseStudySlug(slug)) {
    notFound();
  }

  if (slug === cbfFloV2.slug) {
    return (
      <>
        <Header variant="dark" paddingClass="px-page-case-study" />
        <main className="overflow-x-clip">
          <CaseStudyLayoutV2 study={cbfFloV2} />
        </main>
        <Footer paddingClass="px-page-case-study" />
      </>
    );
  }

  if (slug === onarvoDesk.slug) {
    return (
      <>
        <Header variant="dark" paddingClass="px-page-case-study" />
        <main className="overflow-x-clip">
          <OnarvoDeskLayout study={onarvoDesk} />
        </main>
        <Footer paddingClass="px-page-case-study" />
      </>
    );
  }

  const caseStudy = getCaseStudy(slug);

  if (!caseStudy) {
    notFound();
  }

  const isComplete = Boolean(caseStudy.productContext);

  return (
    <>
      <Header
        variant={isComplete ? "dark" : "light"}
        paddingClass={isComplete ? "px-page-case-study" : "px-page"}
      />
      <main className="overflow-x-clip">
        {isComplete ? (
          <CaseStudyLayout study={caseStudy} />
        ) : (
          <CaseStudyPlaceholder title={caseStudy.title} />
        )}
      </main>
      <Footer paddingClass={isComplete ? "px-page-case-study" : "px-page"} />
    </>
  );
}
