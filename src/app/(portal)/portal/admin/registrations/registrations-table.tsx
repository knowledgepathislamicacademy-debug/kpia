import { GraduationCap, UserRound } from "lucide-react";
import { groupRegistrationsByLearner } from "./group-registrations";
import { BundleFeeForm } from "./bundle-fee-form";
import { SendOnboardingEmailButton } from "./send-onboarding-button";
import {
  RegistrationReviewRow,
  type AdminRegistrationItem,
} from "./registration-review-row";

export interface AdminBundleInvoice {
  id: string;
  userId: string;
  amountMinor: number;
  currency: string;
  description: string;
  status: string;
}

export function RegistrationsTable({
  registrations,
  bundleInvoices,
  onboardingSentByKey = {},
}: {
  registrations: AdminRegistrationItem[];
  bundleInvoices: AdminBundleInvoice[];
  onboardingSentByKey?: Record<string, string>;
}) {
  const groups = groupRegistrationsByLearner(registrations);

  return (
    <div className="space-y-4 lg:overflow-x-auto lg:space-y-0 lg:rounded-2xl lg:border lg:border-border lg:bg-card lg:shadow-sm">
      <table className="w-full border-collapse text-left">
        <thead className="hidden border-b border-border bg-muted/40 text-xs font-semibold uppercase tracking-wider text-muted-foreground lg:table-header-group">
          <tr>
            <th scope="col" className="px-5 py-3.5">
              Programme &amp; Approval
            </th>
            <th scope="col" className="px-4 py-3.5">
              Review Status
            </th>
            <th scope="col" className="px-5 py-3.5 text-right">
              Note &amp; Action
            </th>
          </tr>
        </thead>

        {groups.map((group) => {
          const firstItem = group.items[0];
          const overallPaymentState = firstItem?.paymentState ?? "UNPAID";

          const matchedInvoice = bundleInvoices.find((inv) => {
            const matchesStudent = inv.description.includes(
              `— ${group.studentName}`,
            );
            if (!matchesStudent) return false;
            if (firstItem?.applicantProfileId) {
              return inv.userId === firstItem.applicantProfileId;
            }
            return true;
          });

          const currentAmountNaira = matchedInvoice
            ? matchedInvoice.amountMinor / 100
            : null;

          const sentKey = `${group.applicantEmail.trim().toLowerCase()}::${group.studentName.trim().toLowerCase()}`;
          const lastSentAt = onboardingSentByKey[sentKey];

          return (
            <tbody
              key={group.groupKey}
              className="mb-4 block overflow-hidden rounded-2xl border border-border bg-card shadow-2xs last:mb-0 lg:mb-0 lg:table-row-group lg:rounded-none lg:border-x-0 lg:border-t-0 lg:border-b-2 lg:border-b-border/80 lg:shadow-none"
            >
              {/* Learner Group Header + Follow-up Details + Onboarding Action + Bundle Fee */}
              <tr className="block border-b border-border/80 bg-muted/35 px-4 py-3 lg:table-row lg:px-0 lg:py-0">
                <td
                  colSpan={3}
                  className="block lg:table-cell lg:px-5 lg:py-3.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2.5">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      <span className="inline-flex items-center gap-1.5 text-sm font-bold text-foreground">
                        <GraduationCap
                          className="size-4 text-brand"
                          aria-hidden="true"
                        />
                        Students / learner name: {group.studentName}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                        <UserRound
                          className="size-3.5 text-gold"
                          aria-hidden="true"
                        />
                        <strong className="font-medium text-foreground">
                          {group.applicantName}
                        </strong>
                        <span>
                          ({group.applicantEmail} · {group.applicantPhone})
                        </span>
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-brand/10 px-2.5 py-0.5 text-xs font-semibold text-brand">
                        {group.items.length}{" "}
                        {group.items.length === 1
                          ? "programme"
                          : "programmes"}
                      </span>

                      <SendOnboardingEmailButton
                        applicantEmail={group.applicantEmail}
                        applicantName={group.applicantName}
                        studentName={group.studentName}
                        lastSentAt={lastSentAt}
                      />
                    </div>
                  </div>

                  <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                    <span>
                      Level:{" "}
                      <strong className="font-medium text-foreground">
                        {group.learningLevel || "Not specified"}
                      </strong>
                    </span>
                    <span>
                      Notes:{" "}
                      <strong className="font-medium text-foreground">
                        {group.notes || "None"}
                      </strong>
                    </span>
                    {lastSentAt ? (
                      <span className="text-brand">
                        Onboarding email sent:{" "}
                        {new Date(lastSentAt).toLocaleDateString()}
                      </span>
                    ) : null}
                  </div>

                  <BundleFeeForm
                    key={`${group.groupKey}-${currentAmountNaira ?? "unset"}-${overallPaymentState}`}
                    studentName={group.studentName}
                    applicantEmail={group.applicantEmail}
                    studentProfileId={firstItem?.studentProfileId}
                    applicantProfileId={firstItem?.applicantProfileId}
                    currentPaymentState={overallPaymentState}
                    currentAmountNaira={currentAmountNaira}
                  />
                </td>
              </tr>

              {/* Individual Programme Rows for This Learner */}
              {group.items.map((reg) => (
                <RegistrationReviewRow
                  key={`${reg.id}-${reg.status}-${reg.reviewNote ?? ""}`}
                  registration={reg}
                />
              ))}
            </tbody>
          );
        })}
      </table>
    </div>
  );
}
