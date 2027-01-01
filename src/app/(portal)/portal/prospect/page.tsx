import { ArrowRight, BookOpen, UserRound } from "lucide-react";
import Link from "next/link";
import { DashboardContentBoundary } from "@/components/dashboard/dashboard-content-boundary";
import { getProspectDashboardData } from "@/lib/dashboard/data";
import { EmptyState } from "@/components/dashboard/empty-state";

export default function ProspectDashboardPage() {
  return <DashboardContentBoundary><ProspectDashboardContent /></DashboardContentBoundary>;
}

async function ProspectDashboardContent() {
  const session = await getProspectDashboardData();
  return (
    <div className="space-y-7">
      <section className="rounded-3xl bg-brand px-6 py-8 text-brand-foreground sm:px-8 sm:py-10">
        <p className="text-sm font-semibold text-brand-foreground/80">Prospective learner</p>
        <h2 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">Welcome, {session.profile.fullName.split(" ")[0]}</h2>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-brand-foreground/85">This is your starting point with Knowledge Path Islamic Academy. Your profile is ready, and introductory session registration will appear here when that programme workflow is released.</p>
        <Link href="/portal/prospect/profile" className="mt-6 inline-flex min-h-10 items-center gap-2 rounded-xl bg-background px-4 text-sm font-semibold text-foreground transition-colors hover:bg-background/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">Review profile<ArrowRight className="size-4" aria-hidden="true" /></Link>
      </section>
      <section className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-border bg-card p-5"><span className="flex size-10 items-center justify-center rounded-xl bg-brand/10 text-brand"><UserRound className="size-5" aria-hidden="true" /></span><h3 className="mt-4 font-semibold">Account status</h3><p className="mt-1 text-sm text-muted-foreground">Email verified · {session.profile.approvalStatus.toLowerCase().replaceAll("_", " ")}</p></div>
        <div className="rounded-2xl border border-border bg-card p-5"><span className="flex size-10 items-center justify-center rounded-xl bg-gold/15 text-gold"><BookOpen className="size-5" aria-hidden="true" /></span><h3 className="mt-4 font-semibold">Introductory sessions</h3><p className="mt-1 text-sm text-muted-foreground">Session registration is not available yet.</p></div>
      </section>
      <EmptyState title="No introductory sessions to show" description="Prospect session registration is planned for a later programme phase. No sample sessions or placeholder bookings are displayed." />
    </div>
  );
}
