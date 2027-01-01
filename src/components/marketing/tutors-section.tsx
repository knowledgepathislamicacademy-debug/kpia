import { ArrowRight, BookOpen, Clock, Users } from "lucide-react";

import { Reveal } from "@/components/motion/reveal";
import { SectionLabel } from "@/components/marketing/section-label";
import { AppLinkButton } from "@/components/ui/app-button";

interface TutorItem {
  id: string;
  initials: string;
  name: string;
  course: string;
}

const TUTORS: TutorItem[] = [
  {
    id: "tutor-1",
    initials: "UK",
    name: "Ustadh Kareem Al-Mansoor",
    course: "Qa'idah & Tajweed",
  },
  {
    id: "tutor-2",
    initials: "UH",
    name: "Ustadha Halimah Sadiq",
    course: "Third Term Holiday Track",
  },
  {
    id: "tutor-3",
    initials: "UY",
    name: "Ustadh Yasir Farooq",
    course: "Hifz & Revision",
  },
  {
    id: "tutor-4",
    initials: "UA",
    name: "Ustadha Aisha Bello",
    course: "Arabic Language",
  },
];

const METRICS = [
  {
    id: "programmes",
    icon: BookOpen,
    stat: "6+",
    label: "Core & Seasonal Tracks",
  },
  {
    id: "tutors",
    icon: Users,
    stat: "1-on-1 & Group",
    label: "Level-Matched Classes",
  },
  {
    id: "schedule",
    icon: Clock,
    stat: "Flexible",
    label: "Live Online Sessions",
  },
];

export function TutorsSection() {
  return (
    <section
      id="tutors"
      aria-labelledby="tutors-heading"
      className="border-b border-border/80  py-16 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <Reveal>
          <div className="mx-auto max-w-2xl text-center">
            <SectionLabel>Qualified Tutors</SectionLabel>

            <h2
              id="tutors-heading"
              className="mt-3 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl"
            >
              Meet Our <span className="text-brand">Teaching Team</span>
            </h2>
          </div>
        </Reveal>

        {/* Tutor Cards: Name + Course Only */}
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {TUTORS.map((tutor, idx) => (
            <Reveal key={tutor.id} delay={idx * 0.06}>
              <article className="group flex h-full flex-col items-center rounded-2xl border border-border bg-card p-6 text-center shadow-2xs transition-all duration-200 hover:-translate-y-1 hover:border-brand hover:shadow-md">
                <div className="flex h-24 w-24 items-center justify-center rounded-full border-[3px] border-dashed border-gold p-1.5 transition-transform duration-300 group-hover:scale-[1.03]">
                  <div className="flex h-full w-full items-center justify-center rounded-full bg-brand text-lg font-extrabold text-brand-foreground">
                    {tutor.initials}
                  </div>
                </div>

                <h3 className="mt-4 text-base font-bold text-foreground">
                  {tutor.name}
                </h3>
                <p className="mt-1 text-sm font-medium text-brand">
                  {tutor.course}
                </p>
              </article>
            </Reveal>
          ))}
        </div>

        {/* Single Centered Button */}
        <Reveal delay={0.12}>
          <div className="mt-10 flex justify-center">
            <AppLinkButton
              href="/contact?type=trial"
              variant="primary"
              size="lg"
              className="rounded-full"
            >
              <span>Request Tutor Matching</span>
              <ArrowRight className="h-4 w-4" />
            </AppLinkButton>
          </div>
        </Reveal>

        {/* Metric Strip */}
        <Reveal delay={0.16}>
          <div className="mt-14 grid gap-4 sm:grid-cols-3 sm:gap-6">
            {METRICS.map((metric) => {
              const Icon = metric.icon;
              return (
                <div
                  key={metric.id}
                  className="flex items-center gap-4 rounded-2xl border border-border/80 bg-secondary/45 px-5 py-4"
                >
                  <div className="relative flex h-13 w-13 shrink-0 items-center justify-center">
                    <span
                      aria-hidden="true"
                      className="absolute top-0 left-0 h-11 w-11 rounded-full bg-gold/45"
                    />
                    <div className="relative flex h-12 w-12 items-center justify-center rounded-full bg-brand text-brand-foreground shadow-2xs">
                      <Icon className="h-5 w-5" />
                    </div>
                  </div>

                  <div>
                    <p className="text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">
                      {metric.stat}
                    </p>
                    <p className="text-xs font-medium text-muted-foreground sm:text-sm">
                      {metric.label}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </Reveal>
      </div>
    </section>
  );
}