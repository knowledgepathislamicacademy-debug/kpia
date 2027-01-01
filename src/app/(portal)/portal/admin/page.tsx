import { Activity, GraduationCap, UserCheck, Users } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DashboardContentBoundary } from "@/components/dashboard/dashboard-content-boundary";
import { DashboardMetricCard } from "@/components/dashboard/dashboard-metric-card";
import { EmptyState } from "@/components/dashboard/empty-state";
import { getAdminDashboardData } from "@/lib/dashboard/data";

function formatDate(date: Date) {
  return new Intl.DateTimeFormat("en-NG", { dateStyle: "medium", timeZone: "Africa/Lagos" }).format(date);
}

export default function AdminDashboardPage() {
  return <DashboardContentBoundary cards={4}><AdminDashboardContent /></DashboardContentBoundary>;
}

async function AdminDashboardContent() {
  const data = await getAdminDashboardData();
  return (
    <div className="space-y-7">
      <div>
        <p className="text-sm font-medium text-gold">Academy administration</p>
        <h2 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">Dashboard overview</h2>
        <p className="mt-2 text-sm text-muted-foreground">A current view of registered accounts and academy access.</p>
      </div>

      <section aria-label="Account summary" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <DashboardMetricCard label="Registered accounts" value={data.totalAccounts} detail="Profiles in the academy database" icon={Users} />
        <DashboardMetricCard label="Awaiting approval" value={data.pendingApprovals} detail="Accounts pending administrator review" icon={Activity} />
        <DashboardMetricCard label="Active tutors" value={data.activeTutors} detail="Approved, verified and active" icon={UserCheck} />
        <DashboardMetricCard label="Active learners and parents" value={data.activeLearners} detail="Approved, verified and active" icon={GraduationCap} />
      </section>

      <section className="grid gap-5 xl:grid-cols-2">
        <Card className="rounded-2xl border-border/80 shadow-sm">
          <CardHeader className="border-b border-border/70 px-5 py-4 sm:px-6"><CardTitle>Recently registered accounts</CardTitle></CardHeader>
          <CardContent className="p-0">
            {data.recentAccounts.length ? (
              <ul className="divide-y divide-border/70">
                {data.recentAccounts.map((profile) => (
                  <li key={profile.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-5 py-4 sm:px-6">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">{profile.fullName}</p>
                      <p className="truncate text-xs text-muted-foreground">{profile.user.email}</p>
                    </div>
                    <div className="flex items-center gap-3 text-xs">
                      <span className="rounded-full bg-muted px-2.5 py-1 font-medium">{profile.role}</span>
                      <span className="text-muted-foreground">{profile.user.emailVerifiedAt ? "Verified" : "Unverified"}</span>
                    </div>
                    <time className="w-full text-xs text-muted-foreground sm:w-auto">{formatDate(profile.createdAt)}</time>
                  </li>
                ))}
              </ul>
            ) : <div className="p-5"><EmptyState title="No accounts yet" description="New verified registrations will appear here." /></div>}
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-border/80 shadow-sm">
          <CardHeader className="border-b border-border/70 px-5 py-4 sm:px-6"><CardTitle>Recent account changes</CardTitle></CardHeader>
          <CardContent className="p-0">
            {data.recentChanges.length ? (
              <ul className="divide-y divide-border/70">
                {data.recentChanges.map((event) => (
                  <li key={event.id} className="flex flex-wrap items-center justify-between gap-2 px-5 py-4 sm:px-6">
                    <div>
                      <p className="text-sm font-semibold">{event.target?.fullName ?? "Account"}</p>
                      <p className="text-xs text-muted-foreground">Updated by {event.actor?.fullName ?? "former administrator"}</p>
                    </div>
                    <time className="text-xs text-muted-foreground">{formatDate(event.createdAt)}</time>
                  </li>
                ))}
              </ul>
            ) : <div className="p-5"><EmptyState title="No account changes recorded" description="Administrative account updates will be listed here." /></div>}
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
