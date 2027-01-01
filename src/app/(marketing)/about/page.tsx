import { AboutHero } from "@/components/marketing/about/about-hero";
import { AcademyOverview } from "@/components/marketing/about/academy-overview";
import { MissionVisionSection } from "@/components/marketing/about/mission-vision-section";
import { LearningApproachSection } from "@/components/marketing/about/learning-approach-section";
import { AboutProgrammesSection } from "@/components/marketing/about/about-programmes-section";
import { AboutBenefitsSection } from "@/components/marketing/about/about-benefits-section";
import { AboutCtaSection } from "@/components/marketing/about/about-cta-section";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Learn about Knowledge Path Islamic Academy's mission, qualified tutors, and structured online Islamic education model.",
  alternates: {
    canonical: "/about",
  },
};


export default function AboutPage() {
  return (
    <div className="flex flex-col">
      {/* <AboutHero /> */}

      <AcademyOverview />
      <MissionVisionSection />

      <LearningApproachSection />

      <AboutProgrammesSection />


      <AboutCtaSection /> 
    </div>
  );
}
