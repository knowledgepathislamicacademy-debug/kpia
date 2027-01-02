import Link from "next/link";
import { ArrowRight, BookOpen } from "lucide-react";

export function AboutHero() {
  return (
    <section className="relative overflow-hidden bg-[#F8F7F1]">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-16 sm:px-8 md:py-20 lg:gap-16 lg:px-10 lg:py-24">
        {/* Content */}
        <div className="max-w-2xl">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#0D6049]/15 bg-white px-4 py-2">
            <BookOpen className="h-4 w-4 text-[#B0891B]" />
            <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#0D6049]">
              About Knowledge Path Islamic Academy
            </span>
          </div>

          <h1 className="text-4xl font-bold leading-[1.15] tracking-tight text-[#202B26] sm:text-5xl lg:text-[3.5rem]">
            A Place to Grow in{" "}
            <span className="text-[#0D6049]">Quran and Arabic Learning</span>
          </h1>

          <p className="mt-6 max-w-xl text-base leading-8 text-[#626D67] sm:text-lg">
            Knowledge Path Islamic Academy provides online Quran and Arabic
            education for learners at different stages. We aim to make learning
            accessible through structured programmes, guided instruction and a
            supportive environment for students and families.
          </p>

          <div className="mt-9 flex flex-col gap-4 sm:flex-row">
            <Link
              href="/programmes"
              className="inline-flex min-h-13 items-center justify-center gap-2 rounded-lg bg-[#0D6049] px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#094B39] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D6049] focus-visible:ring-offset-2"
            >
              Explore Our Programmes
              <ArrowRight className="h-4 w-4" />
            </Link>

            <Link
              href="/contact"
              className="inline-flex min-h-13 items-center justify-center rounded-lg border border-[#0D6049]/20 bg-white px-6 py-3.5 text-sm font-semibold text-[#0D6049] transition-colors hover:bg-[#0D6049]/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D6049] focus-visible:ring-offset-2"
            >
              Contact the Academy
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
