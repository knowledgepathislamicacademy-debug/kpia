import Link from "next/link";
import {
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DashboardContentBoundary } from "@/components/dashboard/dashboard-content-boundary";
import { EmptyState } from "@/components/dashboard/empty-state";
import { AvatarUploader } from "@/components/dashboard/avatar-uploader";
import { UserAvatar } from "@/components/dashboard/user-avatar";
import { ProfileDetailsForm } from "@/components/portal/profile-details-form";
import { prisma } from "@/lib/prisma";
import { requireVerifiedPortalAccess } from "@/lib/auth/session";
import { updateTutorProfileAction } from "./actions";

function formatJoined(date: Date): string {
  return new Intl.DateTimeFormat("en-NG", {
    dateStyle: "medium",
    timeZone: "Africa/Lagos",
  }).format(date);
}

export default function TutorProfilePage() {
  return (
    <DashboardContentBoundary cards={2}>
      <TutorProfileContent />
    </DashboardContentBoundary>
  );
}

async function TutorProfileContent() {
  const session = await requireVerifiedPortalAccess(["TUTOR"], "Profile");

  const [profile, activeClassesCount] = await Promise.all([
    prisma.profile.findUnique({
      where: { id: session.profile.id },
      select: {
        id: true,
        fullName: true,
        phone: true,
        timezone: true,
        avatarPath: true,
        role: true,
        approvalStatus: true,
        isActive: true,
        createdAt: true,
        user: { select: { email: true, emailVerifiedAt: true } },
      },
    }),
    prisma.classGroup.count({
      where: { tutorId: session.profile.id, isActive: true },
    }),
  ]);

  if (!profile) {
    return (
      <EmptyState
        title="Profile unavailable"
        description="Your tutor profile could not be loaded. Please sign out and sign in again."
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex items-center gap-3.5">
          <UserAvatar
            profileId={profile.id}
            fullName={profile.fullName}
            avatarPath={profile.avatarPath}
            size="lg"
          />
          <div>
            <p className="text-sm font-medium text-gold">Teaching workspace</p>
            <h2 className="mt-0.5 text-2xl font-bold tracking-tight sm:text-3xl">
              Profile &amp; preferences
            </h2>
            <p className="mt-1.5 text-sm text-muted-foreground">
              Manage your photo, contact details, and preferred timezone. Cohort
              assignments and approval are managed by administration.
            </p>
          </div>
        </div>

        <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-2 text-xs text-muted-foreground">
          <UserRound className="size-4 text-brand" aria-hidden="true" />
          {profile.role}
        </span>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.35fr_0.9fr]">
        <Card className="rounded-2xl border-border/80 shadow-sm">
          <CardHeader className="border-b border-border/70 px-5 py-4 sm:px-6">
            <CardTitle className="text-base">
              Photo, contact &amp; timezone
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6 p-5 sm:p-6">
            <div className="border-b border-border/70 pb-6">
              <AvatarUploader
                profileId={profile.id}
                fullName={profile.fullName}
                initialAvatarPath={profile.avatarPath}
              />
            </div>

            <ProfileDetailsForm
              action={updateTutorProfileAction}
              initialValues={{
                fullName: profile.fullName,
                phone: profile.phone ?? "",
                timezone: profile.timezone || "Africa/Lagos",
              }}
            />
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-border/80 shadow-sm">
          <CardHeader className="border-b border-border/70 px-5 py-4 sm:px-6">
            <CardTitle className="inline-flex items-center gap-2 text-base">
              <ShieldCheck className="size-4 text-brand" aria-hidden="true" />
              Account status
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 p-5 text-xs sm:p-6">
            <div className="space-y-2 rounded-xl border border-border/70 bg-muted/25 p-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground">Email</span>
                <span className="font-medium text-foreground">
                  {profile.user.email}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground">Verification</span>
                <span className="inline-flex items-center gap-1 font-semibold text-brand">
                  <CheckCircle2 className="size-3.5" aria-hidden="true" />
                  {profile.user.emailVerifiedAt ? "Verified" : "Unverified"}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground">Approval</span>
                <span className="font-semibold text-foreground">
                  {profile.approvalStatus}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground">Account access</span>
                <span className="font-semibold text-foreground">
                  {profile.isActive ? "Active" : "Disabled"}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground">Joined</span>
                <span className="text-foreground">
                  {formatJoined(profile.createdAt)}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between rounded-xl border border-border/70 bg-background px-3.5 py-3">
              <span className="inline-flex items-center gap-2 font-medium text-foreground">
                <BookOpen className="size-4 text-gold" aria-hidden="true" />
                Active classes
              </span>
              <Link
                href="/portal/tutor/classes"
                className="inline-flex items-center gap-1 font-semibold text-brand hover:underline"
              >
                <span>{activeClassesCount}</span>
                <ArrowUpRight className="size-3.5" aria-hidden="true" />
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
