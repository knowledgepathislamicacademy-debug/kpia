"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, useReducedMotion } from "motion/react";
import { ArrowLeft, BookOpen } from "lucide-react";

import { ACADEMY_CONFIG } from "@/config/academy";
import { BrandLogo } from "../brand-logo";

interface AuthShellProps {
  headline: string;
  highlight: string;
  description: string;
  cardTitle: string;
  cardSubtitle: string;
  children: React.ReactNode;
}

export function AuthShell({
  cardTitle,
  cardSubtitle,
  children,
}: AuthShellProps) {
  const reduceMotion = useReducedMotion();

  return (
    <div className="grid min-h-screen w-full bg-background text-foreground lg:grid-cols-12">
      {/* ----------------------------------
          Left Image Panel
      ---------------------------------- */}
      <aside className="relative hidden min-h-screen flex-col justify-between overflow-hidden bg-brand text-brand-foreground lg:col-span-5 lg:flex xl:col-span-6">
        {/* Background Image */}
        <Image
          src="/images/auth-bg.webp"
          alt=""
          fill
          sizes="(min-width: 1280px) 50vw, 42vw"
          className="object-cover object-center"
        />

        {/* Image Overlay */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-br from-[#063B2D]/80 via-[#0D6049]/55 to-[#071F19]/80"
        />

        {/* Bottom Gradient */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-[#052E24]/70 to-transparent"
        />

        {/* Back Navigation */}
        <div className="relative z-10 p-8 xl:p-12">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-lg text-sm font-medium text-white/90 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-brand"
          >
            <ArrowLeft className="h-4 w-4 text-gold" aria-hidden="true" />
            <span>Back to website</span>
          </Link>
        </div>

        {/* Brand Identity */}
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: reduceMotion ? 0 : 0.4,
            ease: "easeOut",
          }}
          className="relative z-10 mt-auto p-8 xl:p-12"
        >
          <div className="inline-flex items-center gap-3 rounded-xl border border-white/20 bg-white/10 px-4 py-3 shadow-lg backdrop-blur-md">
            <span className="flex   items-center justify-center overflow-hidden rounded-xl  p-1">
              <span className="relative flex h-11 w-11 items-center justify-center overflow-hidden rounded-full transition-transform duration-200 group-hover:scale-[1.03] sm:h-12 sm:w-12 lg:h-14 lg:w-14">
                <Image
                  src="/images/logo-kpia.webp"
                  alt={`${ACADEMY_CONFIG.brand.fullName} Logo`}
                  fill
                  loading="eager"
                  sizes="56px"
                  className="object-contain object-left"
                />
              </span>
            </span>

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-white">
                  {ACADEMY_CONFIG.brand.shortName}
                </span>

                <span className="rounded bg-gold px-1.5 py-0.5 text-[10px] font-extrabold text-gold-foreground">
                  {ACADEMY_CONFIG.brand.initials}
                </span>
              </div>

              <p dir="rtl" className="mt-1 font-arabic text-xs text-gold">
                {ACADEMY_CONFIG.brand.arabicName}
              </p>
            </div>
          </div>
        </motion.div>

        {/* Copyright */}
        <div className="relative z-10 px-8 pb-7 text-xs text-white/75 xl:px-12 xl:pb-9">
          &copy; {ACADEMY_CONFIG.brand.copyrightYear}{" "}
          {ACADEMY_CONFIG.brand.fullName}
        </div>
      </aside>

      {/* ----------------------------------
          Right Authentication Panel
      ---------------------------------- */}
      <div className="flex min-h-screen flex-1 flex-col bg-background lg:col-span-7 xl:col-span-6">
        {/* Mobile Header */}
        <header className="flex items-center justify-between border-b border-border/80 bg-card px-4 py-3.5 sm:px-6 lg:hidden">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="relative flex h-11 w-11 items-center justify-center overflow-hidden rounded-full transition-transform duration-200 group-hover:scale-[1.03] sm:h-12 sm:w-12 lg:h-14 lg:w-14">
              <Image
                src="/images/logo-kpia.webp"
                alt={`${ACADEMY_CONFIG.brand.fullName} Logo`}
                fill
                loading="eager"
                sizes="56px"
                className="object-contain object-left"
              />
            </span>

            <span className="text-sm font-bold text-foreground">
              {ACADEMY_CONFIG.brand.shortName}
            </span>
          </Link>

          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:text-brand"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to website</span>
          </Link>
        </header>

        {/* Authentication Content */}
        <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-4 py-8 sm:px-6 sm:py-12">
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: reduceMotion ? 0 : 0.3,
              ease: "easeOut",
            }}
            className="w-full rounded-2xl border border-border bg-card p-6 shadow-sm sm:rounded-3xl sm:p-8"
          >
            {/* Card Heading */}
            <div className="mb-7">
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-gold">
                Portal Access
              </p>

              <h1 className="mt-1.5 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
                {cardTitle}
              </h1>

              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                {cardSubtitle}
              </p>
            </div>

            {children}
          </motion.div>
        </main>

        {/* Mobile Copyright */}
        <div className="px-4 pb-5 text-center text-xs text-muted-foreground lg:hidden">
          &copy; {ACADEMY_CONFIG.brand.copyrightYear}{" "}
          {ACADEMY_CONFIG.brand.fullName}
        </div>
      </div>
    </div>
  );
}
