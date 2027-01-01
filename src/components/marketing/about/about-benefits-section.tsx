
import {
  MonitorSmartphone,
  BookOpenCheck,
  HeartHandshake,
  ArrowUpRight,
} from "lucide-react";

const benefits = [
  {
    number: "01",
    icon: MonitorSmartphone,
    title: "Learning Supported by Technology",
    description:
      "Our dedicated online learning portal provides a central place to support organised lessons and make the learning experience easier to manage.",
  },
  {
    number: "02",
    icon: BookOpenCheck,
    title: "Development Through Guidance",
    description:
      "Structured programmes, tutor guidance and consistent practice help learners develop their Quran and Arabic knowledge.",
  },
  {
    number: "03",
    icon: HeartHandshake,
    title: "Support for Students and Families",
    description:
      "We recognise the importance of family involvement and aim to provide a supportive learning experience for students and their parents.",
  },
];

export function AboutBenefitsSection() {
  return (
    <section className="relative overflow-hidden bg-[#0D6049] py-16 sm:py-20 lg:py-24">
      {/* Decorative Elements */}
      <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full border border-white/[0.07]" />
      <div className="pointer-events-none absolute -bottom-32 -left-20 h-96 w-96 rounded-full border border-white/[0.07]" />

      <div className="relative mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        {/* Section Heading */}
        <div className="mx-auto max-w-3xl text-center">
          <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#D5B65D]">
            The KPIA Experience
          </span>

          <h2 className="mt-4 text-3xl font-bold leading-tight tracking-tight text-white sm:text-4xl">
            A Learning Experience Built Around Students and Families
          </h2>

          <p className="mt-5 text-base leading-8 text-white/75">
            We bring together organised learning, educational guidance and
            digital learning support to create an experience that considers
            the needs of both students and their families.
          </p>
        </div>

        {/* Benefit Cards */}
        <div className="mt-12 grid gap-5 md:grid-cols-2 lg:mt-16 lg:grid-cols-3">
          {benefits.map((benefit) => {
            const Icon = benefit.icon;

            return (
              <article
                key={benefit.number}
                className="group flex h-full flex-col rounded-2xl border border-white/10 bg-white/[0.06] p-7 transition-all duration-300 hover:-translate-y-1 hover:border-[#D5B65D]/40 hover:bg-white/[0.09] sm:p-8"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10">
                    <Icon className="h-6 w-6 text-[#D5B65D]" />
                  </div>

                  <span className="text-sm font-bold tracking-wider text-white/40">
                    {benefit.number}
                  </span>
                </div>

                <h3 className="mt-8 text-xl font-bold leading-snug text-white">
                  {benefit.title}
                </h3>

                <p className="mt-4 flex-1 text-sm leading-7 text-white/70">
                  {benefit.description}
                </p>

                <div className="mt-8 flex items-center justify-between border-t border-white/10 pt-5">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#D5B65D]">
                    Knowledge Path Islamic Academy
                  </span>

                  <ArrowUpRight className="h-5 w-5 text-white/50 transition-transform group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-[#D5B65D]" />
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
