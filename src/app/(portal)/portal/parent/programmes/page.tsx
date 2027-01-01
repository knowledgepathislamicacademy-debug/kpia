// import Link from "next/link";
// import { ArrowRight, CheckCircle2, Clock } from "lucide-react";
// import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
// import { DashboardContentBoundary } from "@/components/dashboard/dashboard-content-boundary";
// import { EmptyState } from "@/components/dashboard/empty-state";
// import { getParentProgrammesData } from "@/lib/dashboard/data";
// import { RegisterLinkedChildForm } from "@/app/(portal)/portal/parent/programmes/register-child-form";

// export default function ParentProgrammesPage() {
//   return (
//     <DashboardContentBoundary cards={2}>
//       <ParentProgrammesContent />
//     </DashboardContentBoundary>
//   );
// }

// async function ParentProgrammesContent() {
//   const { children, programmes, registrations } = await getParentProgrammesData();

//   const groupedByChild = new Map<
//     string,
//     {
//       key: string;
//       childName: string;
//       items: typeof registrations;
//     }
//   >();

//   for (const child of children) {
//     groupedByChild.set(child.id, {
//       key: child.id,
//       childName: child.fullName,
//       items: [],
//     });
//   }

//   for (const reg of registrations) {
//     const groupKey = reg.studentProfileId ?? `name:${reg.studentName}`;
//     const existing = groupedByChild.get(groupKey);
//     if (existing) {
//       existing.items.push(reg);
//     } else {
//       groupedByChild.set(groupKey, {
//         key: groupKey,
//         childName: reg.studentName,
//         items: [reg],
//       });
//     }
//   }

//   const childGroups = Array.from(groupedByChild.values()).filter(
//     (g) => g.items.length > 0,
//   );

//   return (
//     <div className="space-y-6">
//       <div className="flex flex-wrap items-end justify-between gap-3">
//         <div>
//           <p className="text-sm font-medium text-gold">Family learning</p>
//           <h2 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
//             Programmes &amp; registrations
//           </h2>
//           <p className="mt-2 text-sm text-muted-foreground">
//             Register linked children for one or more programmes, track approval and payment status per programme, and monitor placement.
//           </p>
//         </div>
//         <Link
//           href="/programmes"
//           className="inline-flex h-10 items-center gap-2 rounded-xl bg-brand px-4 text-sm font-semibold text-brand-foreground transition-colors hover:bg-brand/90"
//         >
//           <span>Browse programmes</span>
//           <ArrowRight className="size-4 text-gold" aria-hidden="true" />
//         </Link>
//       </div>

//       <Card className="rounded-2xl border-border/80 shadow-sm">
//         <CardHeader className="border-b border-border/70 px-5 py-4 sm:px-6">
//           <CardTitle>Register a linked child</CardTitle>
//         </CardHeader>
//         <CardContent className="p-5 sm:p-6">
//           <RegisterLinkedChildForm
//             childrenOptions={children.map((c) => ({ id: c.id, fullName: c.fullName }))}
//             programmes={programmes}
//           />
//         </CardContent>
//       </Card>

//       <Card className="rounded-2xl border-border/80 shadow-sm">
//         <CardHeader className="border-b border-border/70 px-5 py-4 sm:px-6">
//           <CardTitle>Submitted registrations ({registrations.length})</CardTitle>
//         </CardHeader>
//         <CardContent className="p-5 sm:p-6">
//           {childGroups.length ? (
//             <div className="space-y-4">
//               {childGroups.map((group) => (
//                 <div
//                   key={group.key}
//                   className="rounded-2xl border border-border/80 bg-background/60 p-4"
//                 >
//                   <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 pb-2.5">
//                     <h3 className="text-sm font-bold text-foreground">
//                       {group.childName}
//                     </h3>
//                     <span className="text-xs font-medium text-muted-foreground">
//                       {group.items.length}{" "}
//                       {group.items.length === 1 ? "programme" : "programmes"}
//                     </span>
//                   </div>

//                   <ul className="mt-3 space-y-2.5">
//                     {group.items.map((reg) => {
//                       const isApproved = reg.status === "APPROVED";
//                       const isPaid =
//                         reg.paymentState === "PAID" || reg.paymentState === "WAIVED";

//                       return (
//                         <li
//                           key={reg.id}
//                           className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border/70 bg-card p-3 text-sm"
//                         >
//                           <div className="min-w-0">
//                             <p className="font-semibold text-foreground">
//                               {reg.programme.title}
//                             </p>
//                             <p className="text-xs text-muted-foreground">
//                               {reg.programme.category}
//                             </p>
//                             {reg.reviewNote ? (
//                               <p className="mt-1 text-xs text-muted-foreground">
//                                 Admissions note: {reg.reviewNote}
//                               </p>
//                             ) : null}
//                           </div>

//                           <div className="flex flex-wrap items-center gap-2 text-xs">
//                             <span
//                               className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-semibold ${
//                                 isApproved
//                                   ? "bg-brand/15 text-brand"
//                                   : "bg-muted text-muted-foreground"
//                               }`}
//                             >
//                               {isApproved ? (
//                                 <CheckCircle2 className="size-3.5" aria-hidden="true" />
//                               ) : (
//                                 <Clock className="size-3.5" aria-hidden="true" />
//                               )}
//                               <span>
//                                 {isApproved
//                                   ? "Approved"
//                                   : reg.status.replaceAll("_", " ")}
//                               </span>
//                             </span>

//                             <span
//                               className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-semibold ${
//                                 isPaid
//                                   ? "bg-brand/15 text-brand"
//                                   : "bg-accent text-accent-foreground"
//                               }`}
//                             >
//                               {isPaid ? (
//                                 <CheckCircle2 className="size-3.5" aria-hidden="true" />
//                               ) : null}
//                               <span>
//                                 {reg.paymentState === "PAID"
//                                   ? "Paid"
//                                   : reg.paymentState === "WAIVED"
//                                     ? "Fee waived"
//                                     : reg.paymentState.replaceAll("_", " ")}
//                               </span>
//                             </span>
//                           </div>
//                         </li>
//                       );
//                     })}
//                   </ul>
//                 </div>
//               ))}
//             </div>
//           ) : (
//             <EmptyState
//               title="No programme applications submitted yet"
//               description="Use the form above to register a linked child for one or more programmes."
//             />
//           )}
//         </CardContent>
//       </Card>

//       <Card className="rounded-2xl border-border/80 shadow-sm">
//         <CardHeader className="border-b border-border/70 px-5 py-4 sm:px-6">
//           <CardTitle>Children&apos;s active &amp; pending placements</CardTitle>
//         </CardHeader>
//         <CardContent className="p-5 sm:p-6">
//           {children.length ? (
//             <div className="space-y-4">
//               {children.map((child) => (
//                 <div
//                   key={child.id}
//                   className="rounded-xl border border-border/80 p-4"
//                 >
//                   <p className="text-sm font-bold text-foreground">
//                     {child.fullName}
//                   </p>
//                   {child.enrollments.length ? (
//                     <ul className="mt-2 space-y-1.5 text-xs text-muted-foreground">
//                       {child.enrollments.map((enr) => (
//                         <li
//                           key={enr.id}
//                           className="flex flex-wrap items-center justify-between gap-2"
//                         >
//                           <span className="font-medium text-foreground">
//                             {enr.programme.title}
//                           </span>
//                           <span>
//                             {enr.classGroup
//                               ? `${enr.classGroup.title} (${enr.status.replaceAll("_", " ")})`
//                               : enr.status.replaceAll("_", " ")}
//                           </span>
//                         </li>
//                       ))}
//                     </ul>
//                   ) : (
//                     <p className="mt-1 text-xs text-muted-foreground">
//                       Awaiting placement into a programme.
//                     </p>
//                   )}
//                 </div>
//               ))}
//             </div>
//           ) : (
//             <EmptyState
//               title="No linked children yet"
//               description="Link your child's student account under My children to view their placements."
//             />
//           )}
//         </CardContent>
//       </Card>
//     </div>
//   );
// }

import Link from "next/link";
import { ArrowRight, CheckCircle2, Clock } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DashboardContentBoundary } from "@/components/dashboard/dashboard-content-boundary";
import { EmptyState } from "@/components/dashboard/empty-state";
import { getParentProgrammesData } from "@/lib/dashboard/data";
import { RegisterLinkedChildForm } from "@/app/(portal)/portal/parent/programmes/register-child-form";

function formatMoney(amountMinor: number, currency = "NGN") {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amountMinor / 100);
}

export default function ParentProgrammesPage() {
  return (
    <DashboardContentBoundary cards={2}>
      <ParentProgrammesContent />
    </DashboardContentBoundary>
  );
}

async function ParentProgrammesContent() {
  const { children, programmes, registrations, invoices } =
    await getParentProgrammesData();

  const groupedByChild = new Map<
    string,
    {
      key: string;
      childName: string;
      items: typeof registrations;
    }
  >();

  for (const child of children) {
    groupedByChild.set(child.id, {
      key: child.id,
      childName: child.fullName,
      items: [],
    });
  }

  for (const reg of registrations) {
    const groupKey = reg.studentProfileId ?? `name:${reg.studentName}`;
    const existing = groupedByChild.get(groupKey);
    if (existing) {
      existing.items.push(reg);
    } else {
      groupedByChild.set(groupKey, {
        key: groupKey,
        childName: reg.studentName,
        items: [reg],
      });
    }
  }

  const childGroups = Array.from(groupedByChild.values()).filter(
    (g) => g.items.length > 0,
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-gold">Family learning</p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
            Programmes &amp; registrations
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Register linked children for one or more programmes, view each
            child&apos;s consolidated bundle fee, and track approval status.
          </p>
        </div>
        <Link
          href="/programmes"
          className="inline-flex h-10 items-center gap-2 rounded-xl bg-brand px-4 text-sm font-semibold text-brand-foreground transition-colors hover:bg-brand/90"
        >
          <span>Browse programmes</span>
          <ArrowRight className="size-4 text-gold" aria-hidden="true" />
        </Link>
      </div>

      <Card className="rounded-2xl border-border/80 shadow-sm">
        <CardHeader className="border-b border-border/70 px-5 py-4 sm:px-6">
          <CardTitle>Register a linked child</CardTitle>
        </CardHeader>
        <CardContent className="p-5 sm:p-6">
          <RegisterLinkedChildForm
            childrenOptions={children.map((c) => ({
              id: c.id,
              fullName: c.fullName,
            }))}
            programmes={programmes}
          />
        </CardContent>
      </Card>

      <Card className="rounded-2xl border-border/80 shadow-sm">
        <CardHeader className="border-b border-border/70 px-5 py-4 sm:px-6">
          <CardTitle>Submitted registrations ({registrations.length})</CardTitle>
        </CardHeader>
        <CardContent className="p-5 sm:p-6">
          {childGroups.length ? (
            <div className="space-y-4">
              {childGroups.map((group) => {
                const childInvoice = invoices.find((inv) =>
                  inv.description.includes(`— ${group.childName}`),
                );
                const isBundlePaid = childInvoice?.status === "PAID";

                return (
                  <div
                    key={group.key}
                    className="rounded-2xl border border-border/80 bg-background/60 p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/70 pb-3">
                      <div>
                        <h3 className="text-sm font-bold text-foreground">
                          {group.childName}
                        </h3>
                        <p className="text-xs text-muted-foreground">
                          {group.items.length}{" "}
                          {group.items.length === 1
                            ? "programme"
                            : "programmes"}{" "}
                          selected
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        {childInvoice ? (
                          <>
                            <span className="rounded-full bg-background px-3 py-1 font-bold text-foreground ring-1 ring-border">
                              Total:{" "}
                              {formatMoney(
                                childInvoice.amountMinor,
                                childInvoice.currency,
                              )}
                            </span>
                            <span
                              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-semibold ${
                                isBundlePaid
                                  ? "bg-brand/15 text-brand"
                                  : "bg-accent text-accent-foreground"
                              }`}
                            >
                              {isBundlePaid ? (
                                <CheckCircle2
                                  className="size-3.5"
                                  aria-hidden="true"
                                />
                              ) : (
                                <Clock
                                  className="size-3.5"
                                  aria-hidden="true"
                                />
                              )}
                              <span>
                                {isBundlePaid ? "Paid" : "Payment pending"}
                              </span>
                            </span>
                          </>
                        ) : (
                          <span className="rounded-full bg-muted px-2.5 py-1 font-semibold text-muted-foreground">
                            Total fee awaiting admin quote
                          </span>
                        )}
                      </div>
                    </div>

                    <ul className="mt-3 space-y-2.5">
                      {group.items.map((reg) => {
                        const isApproved = reg.status === "APPROVED";

                        return (
                          <li
                            key={reg.id}
                            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border/70 bg-card p-3 text-sm"
                          >
                            <div className="min-w-0">
                              <p className="font-semibold text-foreground">
                                {reg.programme.title}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {reg.programme.category}
                              </p>
                              {reg.reviewNote ? (
                                <p className="mt-1 text-xs text-muted-foreground">
                                  Admissions note: {reg.reviewNote}
                                </p>
                              ) : null}
                            </div>

                            <span
                              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${
                                isApproved
                                  ? "bg-brand/15 text-brand"
                                  : "bg-muted text-muted-foreground"
                              }`}
                            >
                              {isApproved ? (
                                <CheckCircle2
                                  className="size-3.5"
                                  aria-hidden="true"
                                />
                              ) : (
                                <Clock
                                  className="size-3.5"
                                  aria-hidden="true"
                                />
                              )}
                              <span>
                                {isApproved
                                  ? "Approved"
                                  : reg.status.replaceAll("_", " ")}
                              </span>
                            </span>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                );
              })}
            </div>
          ) : (
            <EmptyState
              title="No programme applications submitted yet"
              description="Use the form above to register a linked child for one or more programmes."
            />
          )}
        </CardContent>
      </Card>

      <Card className="rounded-2xl border-border/80 shadow-sm">
        <CardHeader className="border-b border-border/70 px-5 py-4 sm:px-6">
          <CardTitle>Children&apos;s active &amp; pending placements</CardTitle>
        </CardHeader>
        <CardContent className="p-5 sm:p-6">
          {children.length ? (
            <div className="space-y-4">
              {children.map((child) => (
                <div
                  key={child.id}
                  className="rounded-xl border border-border/80 p-4"
                >
                  <p className="text-sm font-bold text-foreground">
                    {child.fullName}
                  </p>
                  {child.enrollments.length ? (
                    <ul className="mt-2 space-y-1.5 text-xs text-muted-foreground">
                      {child.enrollments.map((enr) => (
                        <li
                          key={enr.id}
                          className="flex flex-wrap items-center justify-between gap-2"
                        >
                          <span className="font-medium text-foreground">
                            {enr.programme.title}
                          </span>
                          <span>
                            {enr.classGroup
                              ? `${enr.classGroup.title} (${enr.status.replaceAll("_", " ")})`
                              : enr.status.replaceAll("_", " ")}
                          </span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-1 text-xs text-muted-foreground">
                      Awaiting placement into a programme.
                    </p>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              title="No linked children yet"
              description="Link your child's student account under My children to view their placements."
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
