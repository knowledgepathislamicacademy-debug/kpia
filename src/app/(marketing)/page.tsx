import { HeroSlider } from "@/components/marketing/hero-slider";
import { AboutSection } from "@/components/marketing/about-section";
import { ProgrammesSection } from "@/components/marketing/programmes-section";
import { HowItWorksSection } from "@/components/marketing/how-it-works-section";
import { TestimonialsSection } from "@/components/marketing/testimonials-section";
import { WhyChooseUsSection } from "@/components/marketing/why-choose-us-section";
import { CtaSection } from "@/components/marketing/cta-section";


import type { Metadata } from "next";
import { SITE_SEO } from "@/lib/seo";


export const metadata: Metadata = {
  title: `${SITE_SEO.name} — Live Online Quran, Tajweed & Arabic`,
  description: SITE_SEO.description,
  alternates: {
    canonical: "/",
  },
};


export default function HomePage() {
  return (
    <div className="flex flex-col">
      <HeroSlider />

      <ProgrammesSection />
      <AboutSection />

      <WhyChooseUsSection />
      <HowItWorksSection />

      <TestimonialsSection />

      <CtaSection />
    </div>
  );
}
