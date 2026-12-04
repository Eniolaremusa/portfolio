import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { CaseStudiesSection } from "@/components/home/CaseStudiesSection";
import { HeroSection } from "@/components/home/HeroSection";
import { HobbiesSection } from "@/components/home/HobbiesSection";
import { PersonalExplorationsSection } from "@/components/home/PersonalExplorationsSection";
import { notFound } from "next/navigation";
import { showHobbiesSection } from "@/data/home";
import { showClassicHome } from "@/data";

export default function ClassicHomePage() {
  if (!showClassicHome) notFound();
  return (
    <>
      <Header />
      <main>
        <HeroSection />
        <CaseStudiesSection />
        <PersonalExplorationsSection />
        {showHobbiesSection ? <HobbiesSection /> : null}
      </main>
      <Footer variant="home" />
    </>
  );
}

export const metadata = {
  title: "Classic homepage",
  robots: { index: false },
};
