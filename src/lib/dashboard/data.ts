import "server-only";

import { prisma } from "@/lib/prisma";
import {
  requireVerifiedPortalAccess,
  requireAuthenticatedRole,
} from "@/lib/auth/session";
import type {
  AccountApprovalStatus,
  RegistrationStatus,
  UserRole,
} from "@/generated/prisma/client";

export interface ParentNotificationItem {
  id: string;
  kind: "BUNDLE_FEE" | "PROGRAMME_APPROVAL";
  title: string;
  message: string;
  badge: string;
  isPositive: boolean;
  createdAt: Date;
}

export interface AdminStudentsQuery {
  search?: string;
  filter?: "pending-placement" | "unlinked" | "disabled";
  page?: number;
  pageSize?: number;
}

const activeVerifiedProfile = {
  isActive: true,
  approvalStatus: "APPROVED" as const,
  user: { is: { emailVerifiedAt: { not: null } } },
};

export async function getAdminDashboardData() {
  const session = await requireAuthenticatedRole(["ADMIN"]);
  if (session.profile.approvalStatus !== "APPROVED") {
    return {
      totalAccounts: 0,
      pendingApprovals: 0,
      activeTutors: 0,
      activeLearners: 0,
      recentAccounts: [],
      recentChanges: [],
    };
  }
  const [
    totalAccounts,
    pendingApprovals,
    activeTutors,
    activeLearners,
    recentAccounts,
    recentChanges,
  ] = await Promise.all([
    prisma.profile.count(),
    prisma.profile.count({ where: { approvalStatus: "PENDING" } }),
    prisma.profile.count({
      where: { ...activeVerifiedProfile, role: "TUTOR" },
    }),
    prisma.profile.count({
      where: { ...activeVerifiedProfile, role: { in: ["STUDENT", "PARENT"] } },
    }),
    prisma.profile.findMany({
      take: 5,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        fullName: true,
        role: true,
        approvalStatus: true,
        createdAt: true,
        user: { select: { email: true, emailVerifiedAt: true } },
      },
    }),
    prisma.adminAuditLog.findMany({
      take: 5,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        action: true,
        changes: true,
        createdAt: true,
        actor: { select: { fullName: true } },
        target: { select: { fullName: true } },
      },
    }),
  ]);
  return {
    totalAccounts,
    pendingApprovals,
    activeTutors,
    activeLearners,
    recentAccounts,
    recentChanges,
  };
}

export interface AdminUserFilters {
  search?: string;
  role?: UserRole;
  approvalStatus?: AccountApprovalStatus;
  isActive?: boolean;
  page: number;
}

export async function getAdminUsers(filters: AdminUserFilters) {
  await requireVerifiedPortalAccess(["ADMIN"], "User accounts");
  const search = filters.search?.trim().slice(0, 80);
  const where = {
    ...(filters.role ? { role: filters.role } : {}),
    ...(filters.approvalStatus
      ? { approvalStatus: filters.approvalStatus }
      : {}),
    ...(filters.isActive === undefined ? {} : { isActive: filters.isActive }),
    ...(search
      ? {
          OR: [
            { fullName: { contains: search, mode: "insensitive" as const } },
            {
              user: {
                is: {
                  email: { contains: search, mode: "insensitive" as const },
                },
              },
            },
          ],
        }
      : {}),
  };
  const pageSize = 25;
  const total = await prisma.profile.count({ where });
  const page = Math.min(filters.page, Math.max(1, Math.ceil(total / pageSize)));
  const users = await prisma.profile.findMany({
    where,
    orderBy: { createdAt: "desc" },
    skip: (page - 1) * pageSize,
    take: pageSize,
    select: {
      id: true,
      fullName: true,
      phone: true,
      role: true,
      approvalStatus: true,
      isActive: true,
      createdAt: true,
      user: { select: { email: true, emailVerifiedAt: true } },
    },
  });
  return { users, total, pageSize, page };
}

export async function getAdminAuditRecords() {
  await requireVerifiedPortalAccess(["ADMIN"], "Audit logs");
  const [adminEvents, authEvents] = await Promise.all([
    prisma.adminAuditLog.findMany({
      take: 40,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        action: true,
        changes: true,
        createdAt: true,
        actor: { select: { fullName: true } },
        target: { select: { fullName: true } },
      },
    }),
    prisma.authAuditEvent.findMany({
      take: 40,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        type: true,
        createdAt: true,
        user: { select: { profile: { select: { fullName: true } } } },
      },
    }),
  ]);
  const records = [
    ...adminEvents.map((event) => ({
      id: `admin-${event.id}`,
      action: event.action,
      actor: event.actor?.fullName ?? "Former administrator",
      subject: event.target?.fullName ?? "Deleted account",
      details: event.changes,
      createdAt: event.createdAt,
    })),
    ...authEvents.map((event) => ({
      id: `auth-${event.id}`,
      action: event.type,
      actor: "System",
      subject: event.user?.profile?.fullName ?? "Account",
      details: null,
      createdAt: event.createdAt,
    })),
  ]
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
    .slice(0, 50);

  return records;
}

export async function getTutorDashboardData() {
  const session = await requireAuthenticatedRole(["TUTOR"]);
  if (session.profile.approvalStatus !== "APPROVED") {
    return {
      approvalStatus: session.profile.approvalStatus,
      classes: [] as Array<{
        id: string;
        title: string;
        scheduleNote: string | null;
        programme: { title: string };
        _count: { enrollments: number };
      }>,
    };
  }
  const classes = await prisma.classGroup.findMany({
    where: { tutorId: session.profile.id, isActive: true },
    take: 6,
    orderBy: { title: "asc" },
    select: {
      id: true,
      title: true,
      scheduleNote: true,
      programme: { select: { title: true } },
      _count: { select: { enrollments: true } },
    },
  });
  return {
    approvalStatus: session.profile.approvalStatus,
    classes,
  };
}

export async function getParentDashboardData() {
  const session = await requireAuthenticatedRole(["PARENT"]);
  if (session.profile.approvalStatus !== "APPROVED") return { children: [] };
  const links = await prisma.parentStudent.findMany({
    where: { parentId: session.profile.id },
    orderBy: { createdAt: "desc" },
    take: 8,
    select: {
      id: true,
      student: {
        select: {
          id: true,
          fullName: true,
          enrollments: {
            where: { status: { in: ["ACTIVE", "PENDING_PLACEMENT"] } },
            select: {
              id: true,
              status: true,
              programme: { select: { title: true } },
            },
          },
        },
      },
    },
  });
  return { children: links.map(({ student }) => student) };
}

export async function getProspectDashboardData() {
  return requireAuthenticatedRole(["PROSPECT"]);
}

export async function getAdminProgrammes() {
  await requireVerifiedPortalAccess(["ADMIN"], "Programmes");

  return prisma.programme.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    include: {
      _count: {
        select: {
          registrations: true,
          enrollments: true,
          classes: true,
        },
      },
    },
  });
}

export async function getAdminRegistrations(statusFilter?: RegistrationStatus) {
  await requireVerifiedPortalAccess(["ADMIN"], "Registrations");

  return prisma.programmeRegistration.findMany({
    where: statusFilter ? { status: statusFilter } : undefined,
    orderBy: { createdAt: "desc" },
    take: 100,
    include: {
      programme: {
        select: {
          id: true,
          title: true,
          slug: true,
          category: true,
        },
      },
      reviewedBy: {
        select: {
          fullName: true,
        },
      },
    },
  });
}

export async function getStudentDashboardData() {
  const session = await requireAuthenticatedRole(["STUDENT"]);
  if (session.profile.approvalStatus !== "APPROVED") return { enrollments: [] };

  const enrollments = await prisma.enrollment.findMany({
    where: {
      studentId: session.profile.id,
      status: { in: ["ACTIVE", "PENDING_PLACEMENT"] },
    },
    orderBy: { createdAt: "desc" },
    take: 8,
    select: {
      id: true,
      status: true,
      levelNote: true,
      programme: { select: { title: true } },
      classGroup: {
        select: {
          title: true,
          scheduleNote: true,
          meetingUrl: true,
          tutor: { select: { fullName: true } },
        },
      },
    },
  });

  return {
    enrollments: enrollments.map((enr) => ({
      ...enr,
      classGroup: enr.classGroup
        ? {
            ...enr.classGroup,
            meetingUrl:
              enr.status === "ACTIVE" ? enr.classGroup.meetingUrl : null,
          }
        : null,
    })),
  };
}


export async function getParentChildrenPageData() {
  const session = await requireVerifiedPortalAccess(["PARENT"], "My children");

  const links = await prisma.parentStudent.findMany({
    where: { parentId: session.profile.id },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      createdAt: true,
      student: {
        select: {
          id: true,
          fullName: true,
          approvalStatus: true,
          isActive: true,
          user: { select: { email: true, emailVerifiedAt: true } },
          enrollments: {
            orderBy: { createdAt: "desc" },
            select: {
              id: true,
              status: true,
              levelNote: true,
              programme: { select: { title: true, category: true } },
              classGroup: {
                select: {
                  id: true,
                  title: true,
                  scheduleNote: true,
                  durationMinutes: true,
                  meetingUrl: true,
                  tutor: { select: { fullName: true } },
                  scheduleSlots: {
                    orderBy: [{ dayOfWeek: "asc" }, { startMinutes: "asc" }],
                    select: {
                      id: true,
                      dayOfWeek: true,
                      startMinutes: true,
                      durationMinutes: true,
                      topicLabel: true,
                    },
                  },
                  materials: {
                    orderBy: { createdAt: "desc" },
                    take: 8,
                    select: {
                      id: true,
                      title: true,
                      sizeBytes: true,
                      scheduleSlotId: true,
                    },
                  },
                },
              },
            },
          },
          attendance: {
            orderBy: [{ sessionDate: "desc" }, { createdAt: "desc" }],
            take: 10,
            select: {
              id: true,
              sessionDate: true,
              status: true,
              notes: true,
              classGroup: { select: { title: true } },
            },
          },
          submissions: {
            where: { status: "SUBMITTED" },
            orderBy: { submittedAt: "desc" },
            take: 20,
            select: {
              id: true,
              type: true,
              textContent: true,
              storagePath: true,
              feedbackText: true,
              feedbackAudioPath: true,
              submittedAt: true,
              assignment: {
                select: {
                  title: true,
                  dueDate: true,
                  classGroup: { select: { title: true } },
                },
              },
              gradedBy: { select: { fullName: true } },
              ...submissionFeedbackHistorySelect,
            },
          },
        },
      },
    },
  });

  return {
    links: links.map((link) => ({
      ...link,
      student: {
        ...link.student,
        enrollments: link.student.enrollments.map((enr) => {
          const isActive = enr.status === "ACTIVE";
          return {
            ...enr,
            classGroup: enr.classGroup
              ? {
                  ...enr.classGroup,
                  meetingUrl: isActive ? enr.classGroup.meetingUrl : null,
                  scheduleSlots: isActive ? enr.classGroup.scheduleSlots : [],
                  materials: isActive ? enr.classGroup.materials : [],
                }
              : null,
          };
        }),
      },
    })),
  };
}


export interface ParentScheduledSession {
  key: string;
  studentId: string;
  studentName: string;
  programmeTitle: string;
  cohortId: string;
  cohortTitle: string;
  tutorName: string | null;
  scheduleNote: string | null;
  durationMinutes: number | null;
  meetingUrl: string | null;
  scheduleSlots: Array<{
    id: string;
    dayOfWeek: string;
    startMinutes: number;
    durationMinutes: number;
    topicLabel: string | null;
  }>;
  materials: Array<{
    id: string;
    title: string;
    sizeBytes: number;
    scheduleSlotId: string | null;
  }>;
}

export async function getParentScheduleData() {
  const session = await requireVerifiedPortalAccess(["PARENT"], "Schedule");

  const links = await prisma.parentStudent.findMany({
    where: { parentId: session.profile.id },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      student: {
        select: {
          id: true,
          fullName: true,
          enrollments: {
            orderBy: { createdAt: "desc" },
            select: {
              id: true,
              status: true,
              programme: { select: { title: true } },
              classGroup: {
                select: {
                  id: true,
                  title: true,
                  scheduleNote: true,
                  durationMinutes: true,
                  meetingUrl: true,
                  tutor: { select: { fullName: true } },
                  scheduleSlots: {
                    orderBy: [{ dayOfWeek: "asc" }, { startMinutes: "asc" }],
                    select: {
                      id: true,
                      dayOfWeek: true,
                      startMinutes: true,
                      durationMinutes: true,
                      topicLabel: true,
                    },
                  },
                  materials: {
                    orderBy: { createdAt: "desc" },
                    take: 8,
                    select: {
                      id: true,
                      title: true,
                      sizeBytes: true,
                      scheduleSlotId: true,
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
  });

  const scheduledSessions: ParentScheduledSession[] = [];
  let awaitingCount = 0;

  for (const link of links) {
    for (const enr of link.student.enrollments) {
      if (enr.status !== "ACTIVE" || !enr.classGroup) {
        awaitingCount += 1;
        continue;
      }

      scheduledSessions.push({
        key: `${link.id}:${enr.id}`,
        studentId: link.student.id,
        studentName: link.student.fullName,
        programmeTitle: enr.programme.title,
        cohortId: enr.classGroup.id,
        cohortTitle: enr.classGroup.title,
        tutorName: enr.classGroup.tutor?.fullName ?? null,
        scheduleNote: enr.classGroup.scheduleNote,
        durationMinutes: enr.classGroup.durationMinutes,
        meetingUrl: enr.classGroup.meetingUrl,
        scheduleSlots: enr.classGroup.scheduleSlots,
        materials: enr.classGroup.materials,
      });
    }
  }

  return {
    timezone: session.profile.timezone,
    scheduledSessions,
    awaitingCount,
  };
}


export async function getParentProgrammesData() {
  const session = await requireVerifiedPortalAccess(["PARENT"], "Programmes");

  const [links, activeProgrammes] = await Promise.all([
    prisma.parentStudent.findMany({
      where: { parentId: session.profile.id },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        student: {
          select: {
            id: true,
            fullName: true,
            enrollments: {
              orderBy: { createdAt: "desc" },
              select: {
                id: true,
                status: true,
                levelNote: true,
                programme: {
                  select: {
                    title: true,
                    category: true,
                    scheduleSummary: true,
                  },
                },
                classGroup: {
                  select: {
                    title: true,
                    scheduleNote: true,
                    tutor: { select: { fullName: true } },
                  },
                },
              },
            },
          },
        },
      },
    }),
    prisma.programme.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
      select: {
        id: true,
        slug: true,
        title: true,
        category: true,
        isSeasonal: true,
      },
    }),
  ]);

  const linkedStudentIds = links.map((l) => l.student.id);

  const registrations = await prisma.programmeRegistration.findMany({
    where: {
      OR: [
        { applicantProfileId: session.profile.id },
        { applicantEmail: session.authEmail },
        ...(linkedStudentIds.length > 0
          ? [{ studentProfileId: { in: linkedStudentIds } }]
          : []),
      ],
    },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      programmeId: true,
      studentProfileId: true,
      studentName: true,
      status: true,
      paymentState: true,
      reviewNote: true,
      createdAt: true,
      programme: { select: { title: true, slug: true, category: true } },
    },
  });

  const invoices = await prisma.invoice.findMany({
    where: { userId: session.profile.id },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      amountMinor: true,
      currency: true,
      description: true,
      status: true,
      dueDate: true,
      paidAt: true,
      createdAt: true,
    },
  });

  return {
    parentProfile: {
      id: session.profile.id,
      fullName: session.profile.fullName,
      phone: session.profile.phone,
      email: session.authEmail,
    },
    children: links.map((l) => l.student),
    programmes: activeProgrammes,
    registrations,
    invoices,
  };
}

export async function getProspectRegistrationsData() {
  const session = await requireAuthenticatedRole(["PROSPECT"]);

  const registrations = await prisma.programmeRegistration.findMany({
    where: {
      OR: [
        { applicantProfileId: session.profile.id },
        { applicantEmail: session.authEmail },
      ],
    },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      studentName: true,
      status: true,
      paymentState: true,
      reviewNote: true,
      createdAt: true,
      programme: { select: { title: true, category: true } },
    },
  });

  return { session, registrations };
}

export async function getStudentOnboardingData() {
  const session = await requireAuthenticatedRole(["STUDENT"]);

  const [parentLinksCount, enrollments, registrations] = await Promise.all([
    prisma.parentStudent.count({
      where: { studentId: session.profile.id },
    }),
    prisma.enrollment.findMany({
      where: { studentId: session.profile.id },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        status: true,
        levelNote: true,
        programme: { select: { title: true, category: true } },
        classGroup: {
          select: {
            title: true,
            scheduleNote: true,
            tutor: { select: { fullName: true } },
          },
        },
      },
    }),
    prisma.programmeRegistration.findMany({
      where: {
        OR: [
          { studentProfileId: session.profile.id },
          { applicantProfileId: session.profile.id },
          { applicantEmail: session.authEmail },
        ],
      },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        status: true,
        paymentState: true,
        programme: { select: { title: true } },
      },
    }),
  ]);

  return {
    session,
    parentLinksCount,
    enrollments,
    registrations,
  };
}

export interface AdminRegistrationFilters {
  search?: string;
  status?: RegistrationStatus;
  page: number;
}

export async function getAdminRegistrationsPaginated(
  filters: AdminRegistrationFilters,
) {
  await requireVerifiedPortalAccess(["ADMIN"], "Registrations");

  const search = filters.search?.trim().slice(0, 80);
  const where = {
    ...(filters.status ? { status: filters.status } : {}),
    ...(search
      ? {
          OR: [
            { studentName: { contains: search, mode: "insensitive" as const } },
            {
              applicantName: { contains: search, mode: "insensitive" as const },
            },
            {
              applicantEmail: {
                contains: search,
                mode: "insensitive" as const,
              },
            },
            {
              programme: {
                is: {
                  title: { contains: search, mode: "insensitive" as const },
                },
              },
            },
          ],
        }
      : {}),
  };

  const pageSize = 15; // Change this number to adjust registrations per page
  const total = await prisma.programmeRegistration.count({ where });
  const page = Math.min(filters.page, Math.max(1, Math.ceil(total / pageSize)));

  const [registrations, bundleInvoices] = await Promise.all([
    prisma.programmeRegistration.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: {
        programme: {
          select: {
            id: true,
            title: true,
            slug: true,
            category: true,
          },
        },
        reviewedBy: {
          select: {
            fullName: true,
          },
        },
      },
    }),
    prisma.invoice.findMany({
      where: {
        description: { contains: "Bundle (" },
      },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        userId: true,
        amountMinor: true,
        currency: true,
        description: true,
        status: true,
      },
    }),
  ]);

  return { registrations, bundleInvoices, total, pageSize, page };
}

function formatNaira(amountMinor: number, currency = "NGN"): string {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amountMinor / 100);
}

export async function getParentNotificationsData() {
  const session = await requireVerifiedPortalAccess(
    ["PARENT"],
    "Notifications",
  );

  const links = await prisma.parentStudent.findMany({
    where: { parentId: session.profile.id },
    select: { studentId: true },
  });

  const targetIds = [
    session.profile.id,
    ...links.map((link) => link.studentId),
  ];

  const [auditLogs, invoices] = await Promise.all([
    prisma.adminAuditLog.findMany({
      where: {
        action: "REGISTRATION_REVIEWED",
        targetProfileId: { in: targetIds },
      },
      orderBy: { createdAt: "desc" },
      take: 30,
      select: {
        id: true,
        changes: true,
        createdAt: true,
      },
    }),
    prisma.invoice.findMany({
      where: { userId: session.profile.id },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        amountMinor: true,
        currency: true,
        description: true,
        status: true,
        dueDate: true,
        paidAt: true,
        createdAt: true,
      },
    }),
  ]);

  const notifications: ParentNotificationItem[] = [];

  for (const log of auditLogs) {
    const payload =
      log.changes &&
      typeof log.changes === "object" &&
      !Array.isArray(log.changes)
        ? (log.changes as Record<string, unknown>)
        : null;

    if (!payload) continue;

    const studentName =
      typeof payload.studentName === "string"
        ? payload.studentName
        : "Your child";

    if (payload.type === "BUNDLE_FEE_UPDATED") {
      const amountMinor =
        typeof payload.amountMinor === "number" ? payload.amountMinor : 0;
      const previousAmountMinor =
        typeof payload.previousAmountMinor === "number"
          ? payload.previousAmountMinor
          : null;
      const currency =
        typeof payload.currency === "string" ? payload.currency : "NGN";
      const paymentState =
        typeof payload.paymentState === "string"
          ? payload.paymentState
          : "UNPAID";
      const subjects = Array.isArray(payload.subjects)
        ? payload.subjects.filter((s): s is string => typeof s === "string")
        : [];

      const isPaid = paymentState === "PAID" || paymentState === "WAIVED";
      const amountText = formatNaira(amountMinor, currency);
      const subjectText = subjects.length ? ` (${subjects.join(", ")})` : "";

      let message = `Overall bundle fee for ${studentName}${subjectText} is set to ${amountText}.`;
      if (previousAmountMinor !== null && previousAmountMinor !== amountMinor) {
        message = `Overall bundle fee for ${studentName}${subjectText} was updated from ${formatNaira(previousAmountMinor, currency)} to ${amountText}.`;
      }

      notifications.push({
        id: log.id,
        kind: "BUNDLE_FEE",
        title: isPaid
          ? "Bundle payment confirmed"
          : previousAmountMinor !== null && previousAmountMinor !== amountMinor
            ? "Bundle fee updated"
            : "Bundle fee assigned",
        message,
        badge:
          paymentState === "PAID"
            ? "Paid"
            : paymentState === "WAIVED"
              ? "Fee waived"
              : "Payment pending",
        isPositive: isPaid,
        createdAt: log.createdAt,
      });
      continue;
    }

    if (payload.type === "PROGRAMME_APPROVAL") {
      const programmeTitle =
        typeof payload.programmeTitle === "string"
          ? payload.programmeTitle
          : "a programme";
      const status =
        typeof payload.status === "string" ? payload.status : "PENDING_REVIEW";
      const reviewNote =
        typeof payload.reviewNote === "string" && payload.reviewNote.trim()
          ? payload.reviewNote.trim()
          : null;

      const isApproved = status === "APPROVED";
      const statusLabel = status.replaceAll("_", " ");

      notifications.push({
        id: log.id,
        kind: "PROGRAMME_APPROVAL",
        title: isApproved
          ? `Programme approved: ${programmeTitle}`
          : `Registration update: ${programmeTitle}`,
        message: reviewNote
          ? `${studentName}'s registration status is now ${statusLabel}. Note: ${reviewNote}`
          : `${studentName}'s registration status is now ${statusLabel}.`,
        badge: isApproved ? "Approved" : statusLabel,
        isPositive: isApproved,
        createdAt: log.createdAt,
      });
    }
  }

  return {
    notifications,
    invoices,
  };
}

export async function getAdminStudentsData(query: AdminStudentsQuery = {}) {
  await requireVerifiedPortalAccess(["ADMIN"], "Students");

  const pageSize = Math.min(50, Math.max(1, query.pageSize ?? 15));
  const page = Math.min(10_000, Math.max(1, query.page ?? 1));
  const q = (query.search ?? "").trim().slice(0, 80);

  const baseWhere = { role: "STUDENT" as const };

  const filterWhere =
    query.filter === "pending-placement"
      ? {
          enrollments: {
            some: {
              OR: [
                { status: "PENDING_PLACEMENT" as const },
                { classGroupId: null },
              ],
            },
          },
        }
      : query.filter === "unlinked"
        ? { studentLinks: { none: {} } }
        : query.filter === "disabled"
          ? { isActive: false }
          : {};

  const searchWhere = q
    ? {
        OR: [
          { fullName: { contains: q, mode: "insensitive" as const } },
          { phone: { contains: q, mode: "insensitive" as const } },
          {
            user: {
              is: { email: { contains: q, mode: "insensitive" as const } },
            },
          },
          {
            studentLinks: {
              some: {
                parent: {
                  fullName: { contains: q, mode: "insensitive" as const },
                },
              },
            },
          },
          {
            enrollments: {
              some: {
                OR: [
                  {
                    programme: {
                      title: { contains: q, mode: "insensitive" as const },
                    },
                  },
                  {
                    classGroup: {
                      title: { contains: q, mode: "insensitive" as const },
                    },
                  },
                  {
                    tutorAssignments: {
                      some: {
                        isActive: true,
                        tutor: {
                          fullName: {
                            contains: q,
                            mode: "insensitive" as const,
                          },
                        },
                      },
                    },
                  },
                ],
              },
            },
          },
        ],
      }
    : {};

  const where = { ...baseWhere, ...filterWhere, ...searchWhere };

  const [
    total,
    students,
    totalLearners,
    placedCount,
    pendingPlacementCount,
    unlinkedGuardianCount,
  ] = await Promise.all([
    prisma.profile.count({ where }),
    prisma.profile.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
      select: {
        id: true,
        fullName: true,
        phone: true,
        timezone: true,
        approvalStatus: true,
        isActive: true,
        user: { select: { email: true, emailVerifiedAt: true } },
        studentLinks: {
          select: {
            parent: { select: { id: true, fullName: true } },
          },
        },
        enrollments: {
          orderBy: { createdAt: "desc" },
          select: {
            id: true,
            status: true,
            levelNote: true,
            programme: { select: { title: true, category: true } },
            classGroup: {
              select: {
                id: true,
                title: true,
                tutor: { select: { fullName: true } },
              },
            },
            tutorAssignments: {
              where: { isActive: true },
              orderBy: { createdAt: "asc" },
              select: {
                id: true,
                subjectLabel: true,
                tutor: { select: { id: true, fullName: true } },
              },
            },
          },
        },
      },
    }),
    prisma.profile.count({ where: baseWhere }),
    prisma.profile.count({
      where: {
        ...baseWhere,
        enrollments: { some: { classGroupId: { not: null } } },
      },
    }),
    prisma.profile.count({
      where: {
        ...baseWhere,
        enrollments: {
          some: {
            OR: [{ status: "PENDING_PLACEMENT" }, { classGroupId: null }],
          },
        },
      },
    }),
    prisma.profile.count({
      where: { ...baseWhere, studentLinks: { none: {} } },
    }),
  ]);

  return {
    students,
    total,
    page,
    pageSize,
    summary: {
      totalLearners,
      placedCount,
      pendingPlacementCount,
      unlinkedGuardianCount,
    },
  };
}


export async function getAdminClassesData() {
  await requireVerifiedPortalAccess(["ADMIN"], "Classes");

  const [classes, programmes, approvedTutors] = await Promise.all([
    prisma.classGroup.findMany({
      orderBy: [{ isActive: "desc" }, { title: "asc" }],
      select: {
        id: true,
        title: true,
        scheduleNote: true,
        isActive: true,
        createdAt: true,
        programme: { select: { id: true, title: true, category: true } },
        tutor: { select: { id: true, fullName: true } },
        _count: { select: { enrollments: true, materials: true } },
        enrollments: {
          orderBy: { createdAt: "asc" },
          select: {
            id: true,
            status: true,
            levelNote: true,
            student: {
              select: {
                id: true,
                fullName: true,
                user: { select: { email: true } },
              },
            },
          },
        },
        handovers: {
          orderBy: { createdAt: "desc" },
          take: 3,
          select: {
            id: true,
            milestone: true,
            summary: true,
            nextSteps: true,
            createdAt: true,
            tutor: { select: { fullName: true } },
          },
        },
        tutorAssignments: {
          where: { isActive: true },
          select: {
            id: true,
            studentId: true,
            subjectLabel: true,
            tutor: { select: { id: true, fullName: true } },
          },
        },
        scheduleSlots: {
          orderBy: [{ dayOfWeek: "asc" }, { startMinutes: "asc" }],
          select: {
            id: true,
            dayOfWeek: true,
            startMinutes: true,
            durationMinutes: true,
            topicLabel: true,
            studentId: true,
            tutorId: true,
          },
        },
      },
    }),
    prisma.programme.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: "asc" }, { title: "asc" }],
      select: { id: true, title: true, category: true },
    }),
    prisma.profile.findMany({
      where: {
        role: "TUTOR",
        approvalStatus: "APPROVED",
        isActive: true,
        user: { is: { emailVerifiedAt: { not: null } } },
      },
      orderBy: { fullName: "asc" },
      select: { id: true, fullName: true },
    }),
  ]);

  return { classes, programmes, approvedTutors };
}


export async function getPendingPlacementsData() {
  await requireVerifiedPortalAccess(["ADMIN"], "Classes");

  return prisma.enrollment.findMany({
    where: { status: "PENDING_PLACEMENT" },
    orderBy: { createdAt: "asc" },
    take: 50,
    select: {
      id: true,
      levelNote: true,
      createdAt: true,
      student: { select: { id: true, fullName: true } },
      programme: { select: { id: true, title: true, capacity: true } },
    },
  });
}


export async function getTutorScheduleData() {
  const session = await requireVerifiedPortalAccess(["TUTOR"], "Schedule");
  if (session.profile.approvalStatus !== "APPROVED") {
    return {
      approvalStatus: session.profile.approvalStatus,
      timezone: session.profile.timezone,
      classes: [] as Array<{
        id: string;
        title: string;
        scheduleNote: string | null;
        durationMinutes: number | null;
        meetingUrl: string | null;
        programme: { title: string; category: string };
        _count: { enrollments: number };
        enrollments: Array<{
          id: string;
          levelNote: string | null;
          student: {
            id: string;
            fullName: string;
            avatarPath: string | null;
            user: { email: string };
          };
        }>;
        scheduleSlots: Array<{
          id: string;
          dayOfWeek: string;
          startMinutes: number;
          durationMinutes: number;
          timezone: string;
          topicLabel: string | null;
          student: { id: string; fullName: string } | null;
        }>;
        materials: Array<{
          id: string;
          title: string;
          mimeType: string;
          sizeBytes: number;
          scheduleSlotId: string | null;
          createdAt: Date;
        }>;
        handovers: Array<{
          id: string;
          milestone: string;
          summary: string;
          nextSteps: string;
          createdAt: Date;
          tutor: { fullName: string };
        }>;
      }>,
    };
  }

  const classes = await prisma.classGroup.findMany({
    where: { tutorId: session.profile.id, isActive: true },
    orderBy: { title: "asc" },
    select: {
      id: true,
      title: true,
      scheduleNote: true,
      durationMinutes: true,
      meetingUrl: true,
      programme: { select: { title: true, category: true } },
      _count: { select: { enrollments: true } },
      enrollments: {
        where: { status: "ACTIVE" },
        orderBy: { createdAt: "asc" },
        select: {
          id: true,
          levelNote: true,
          student: {
            select: {
              id: true,
              fullName: true,
              avatarPath: true,
              user: { select: { email: true } },
            },
          },
        },
      },
      scheduleSlots: {
        orderBy: [{ dayOfWeek: "asc" }, { startMinutes: "asc" }],
        select: {
          id: true,
          dayOfWeek: true,
          startMinutes: true,
          durationMinutes: true,
          timezone: true,
          topicLabel: true,
          student: { select: { id: true, fullName: true } },
        },
      },
      materials: {
        orderBy: { createdAt: "desc" },
        take: 25,
        select: {
          id: true,
          title: true,
          mimeType: true,
          sizeBytes: true,
          scheduleSlotId: true,
          createdAt: true,
        },
      },
      handovers: {
        orderBy: { createdAt: "desc" },
        take: 5,
        select: {
          id: true,
          milestone: true,
          summary: true,
          nextSteps: true,
          createdAt: true,
          tutor: { select: { fullName: true } },
        },
      },
    },
  });

  return {
    approvalStatus: session.profile.approvalStatus,
    timezone: session.profile.timezone,
    classes,
  };
}



export async function getStudentScheduleData() {
  const session = await requireVerifiedPortalAccess(["STUDENT"], "Schedule");
  if (session.profile.approvalStatus !== "APPROVED") {
    return {
      approvalStatus: session.profile.approvalStatus,
      timezone: session.profile.timezone,
      enrollments: [] as Array<{
        id: string;
        status: string;
        levelNote: string | null;
        programme: { title: string; category: string };
        classGroup: {
          id: string;
          title: string;
          scheduleNote: string | null;
          durationMinutes: number | null;
          meetingUrl: string | null;
          tutor: { fullName: string };
          scheduleSlots: Array<{
            id: string;
            dayOfWeek: string;
            startMinutes: number;
            durationMinutes: number;
            topicLabel: string | null;
          }>;
          materials: Array<{
            id: string;
            title: string;
            sizeBytes: number;
            scheduleSlotId: string | null;
          }>;
        } | null;
      }>,
    };
  }

  const enrollments = await prisma.enrollment.findMany({
    where: {
      studentId: session.profile.id,
      status: { in: ["ACTIVE", "PENDING_PLACEMENT"] },
    },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      status: true,
      levelNote: true,
      programme: { select: { title: true, category: true } },
      classGroup: {
        select: {
          id: true,
          title: true,
          scheduleNote: true,
          durationMinutes: true,
          meetingUrl: true,
          tutor: { select: { fullName: true } },
          scheduleSlots: {
            orderBy: [{ dayOfWeek: "asc" }, { startMinutes: "asc" }],
            select: {
              id: true,
              dayOfWeek: true,
              startMinutes: true,
              durationMinutes: true,
              topicLabel: true,
            },
          },
          materials: {
            orderBy: { createdAt: "desc" },
            take: 12,
            select: {
              id: true,
              title: true,
              sizeBytes: true,
              scheduleSlotId: true,
            },
          },
        },
      },
    },
  });

  // Never leak meetingUrl or materials for non-ACTIVE enrollments
  const scopedEnrollments = enrollments.map((enr) => ({
    id: enr.id,
    status: enr.status,
    levelNote: enr.levelNote,
    programme: enr.programme,
    classGroup: enr.classGroup
      ? {
          id: enr.classGroup.id,
          title: enr.classGroup.title,
          scheduleNote: enr.classGroup.scheduleNote,
          durationMinutes: enr.classGroup.durationMinutes,
          meetingUrl:
            enr.status === "ACTIVE" ? enr.classGroup.meetingUrl : null,
          tutor: enr.classGroup.tutor,
          scheduleSlots:
            enr.status === "ACTIVE" ? enr.classGroup.scheduleSlots : [],
          materials: enr.status === "ACTIVE" ? enr.classGroup.materials : [],
        }
      : null,
  }));

  return {
    approvalStatus: session.profile.approvalStatus,
    timezone: session.profile.timezone,
    enrollments: scopedEnrollments,
  };
}







export async function getTutorAttendanceData() {
  const session = await requireVerifiedPortalAccess(["TUTOR"], "Attendance");
  if (session.profile.approvalStatus !== "APPROVED") {
    return {
      approvalStatus: session.profile.approvalStatus,
      timezone: session.profile.timezone,
      classes: [],
    };
  }

  const classes = await prisma.classGroup.findMany({
    where: { tutorId: session.profile.id, isActive: true },
    orderBy: { title: "asc" },
    select: {
      id: true,
      title: true,
      scheduleNote: true,
      programme: { select: { title: true } },
      enrollments: {
        where: { status: "ACTIVE" },
        orderBy: { createdAt: "asc" },
        select: {
          student: { select: { id: true, fullName: true } },
        },
      },
      attendance: {
        orderBy: { sessionDate: "desc" },
        take: 60,
        select: {
          id: true,
          studentId: true,
          sessionDate: true,
          status: true,
          notes: true,
        },
      },
    },
  });

  return {
    approvalStatus: session.profile.approvalStatus,
    timezone: session.profile.timezone,
    classes,
  };
}

export async function getAdminAttendanceData() {
  await requireVerifiedPortalAccess(["ADMIN"], "Attendance");

  const [classes, records] = await Promise.all([
    prisma.classGroup.findMany({
      orderBy: [{ isActive: "desc" }, { title: "asc" }],
      select: {
        id: true,
        title: true,
        programme: { select: { title: true } },
        enrollments: {
          where: { status: "ACTIVE" },
          select: {
            student: { select: { id: true, fullName: true } },
          },
        },
      },
    }),
    prisma.attendance.findMany({
      orderBy: [{ sessionDate: "desc" }, { createdAt: "desc" }],
      take: 80,
      select: {
        id: true,
        classGroupId: true,
        studentId: true,
        sessionDate: true,
        status: true,
        notes: true,
        classGroup: { select: { title: true } },
        student: { select: { fullName: true } },
      },
    }),
  ]);

  return { classes, records };
}

export async function getStudentAttendanceSummaryData() {
  const session = await requireVerifiedPortalAccess(["STUDENT"], "Attendance");

  const records = await prisma.attendance.findMany({
    where: {
      studentId: session.profile.id,
      classGroup: {
        enrollments: {
          some: { studentId: session.profile.id, status: "ACTIVE" },
        },
      },
    },
    orderBy: [{ sessionDate: "desc" }, { createdAt: "desc" }],
    take: 60,
    select: {
      id: true,
      sessionDate: true,
      status: true,
      notes: true,
      classGroup: { select: { title: true } },
    },
  });

  return { timezone: session.profile.timezone, records };
}

const submissionFeedbackHistorySelect = {
  feedbackHistory: {
    orderBy: { version: "desc" as const },
    select: {
      id: true,
      version: true,
      feedbackText: true,
      createdAt: true,
      author: { select: { fullName: true } },
    },
  },
};

export async function getTutorAssignmentsData() {
  const session = await requireVerifiedPortalAccess(["TUTOR"], "Assignments");
  if (session.profile.approvalStatus !== "APPROVED") {
    return {
      approvalStatus: session.profile.approvalStatus,
      classes: [],
      assignments: [],
    };
  }

  const [classes, assignments] = await Promise.all([
    prisma.classGroup.findMany({
      where: { tutorId: session.profile.id, isActive: true },
      orderBy: { title: "asc" },
      select: {
        id: true,
        title: true,
        programme: { select: { title: true } },
      },
    }),
    prisma.assignment.findMany({
      where: { classGroup: { tutorId: session.profile.id, isActive: true } },
      orderBy: { createdAt: "desc" },
      take: 40,
      select: {
        id: true,
        title: true,
        instructions: true,
        dueDate: true,
        createdAt: true,
        classGroup: { select: { id: true, title: true } },
        submissions: {
          orderBy: { submittedAt: "desc" },
          where: { status: "SUBMITTED" },
          select: {
            id: true,
            type: true,
            textContent: true,
            storagePath: true,
            feedbackText: true,
            feedbackAudioPath: true,
            submittedAt: true,
            student: { select: { id: true, fullName: true } },
            gradedBy: { select: { fullName: true } },
            ...submissionFeedbackHistorySelect,
          },
        },
      },
    }),
  ]);

  return {
    approvalStatus: session.profile.approvalStatus,
    classes,
    assignments,
  };
}

export async function getStudentAssignmentsData() {
  const session = await requireVerifiedPortalAccess(["STUDENT"], "Assignments");

  const activeEnrollments = await prisma.enrollment.findMany({
    where: {
      studentId: session.profile.id,
      status: "ACTIVE",
      classGroupId: { not: null },
    },
    select: { classGroupId: true },
  });

  const activeClassIds = activeEnrollments
    .map((e) => e.classGroupId)
    .filter((id): id is string => Boolean(id));

  if (activeClassIds.length === 0) {
    return { assignments: [], submissions: [] };
  }

  const [assignments, submissions] = await Promise.all([
    prisma.assignment.findMany({
      where: { classGroupId: { in: activeClassIds } },
      orderBy: [{ dueDate: "asc" }, { createdAt: "desc" }],
      take: 40,
      select: {
        id: true,
        title: true,
        instructions: true,
        dueDate: true,
        classGroup: { select: { id: true, title: true } },
        submissions: {
          where: { studentId: session.profile.id, status: "SUBMITTED" },
          orderBy: { submittedAt: "desc" },
          take: 40,
          select: {
            id: true,
            type: true,
            textContent: true,
            storagePath: true,
            feedbackText: true,
            feedbackAudioPath: true,
            submittedAt: true,
            gradedBy: { select: { fullName: true } },
            ...submissionFeedbackHistorySelect,
          },
        },
      },
    }),
    prisma.submission.findMany({
      where: { studentId: session.profile.id },
      orderBy: { submittedAt: "desc" },
      take: 40,
      select: {
        id: true,
        type: true,
        textContent: true,
        storagePath: true,
        feedbackText: true,
        feedbackAudioPath: true,
        submittedAt: true,
        assignment: {
          select: {
            title: true,
            classGroup: { select: { title: true } },
          },
        },
        gradedBy: { select: { fullName: true } },
        ...submissionFeedbackHistorySelect,
      },
    }),
  ]);

  return { assignments, submissions };
}

export async function getAdminSubmissionsOversightData() {
  await requireVerifiedPortalAccess(["ADMIN"], "Submissions oversight");

  const [submissions, handovers] = await Promise.all([
    prisma.submission.findMany({
      where: { status: "SUBMITTED" },
      orderBy: { submittedAt: "desc" },
      take: 100,
      select: {
        id: true,
        type: true,
        textContent: true,
        storagePath: true,
        feedbackText: true,
        feedbackAudioPath: true,
        submittedAt: true,
        student: {
          select: {
            fullName: true,
            user: { select: { email: true } },
          },
        },
        assignment: {
          select: {
            title: true,
            classGroup: {
              select: {
                id: true,
                title: true,
                tutor: { select: { fullName: true } },
              },
            },
          },
        },
        gradedBy: { select: { fullName: true } },
        ...submissionFeedbackHistorySelect,
      },
    }),
    prisma.tutorHandover.findMany({
      orderBy: { createdAt: "desc" },
      take: 100,
      select: {
        id: true,
        milestone: true,
        summary: true,
        nextSteps: true,
        createdAt: true,
        tutor: { select: { fullName: true } },
        classGroup: {
          select: {
            id: true,
            title: true,
            isActive: true,
            programme: { select: { title: true } },
          },
        },
      },
    }),
  ]);

  return { submissions, handovers };
}




export async function getAdminTutorsData() {
  await requireVerifiedPortalAccess(["ADMIN"], "Tutors");

  const profiles = await prisma.profile.findMany({
    where: { role: "TUTOR" },
    orderBy: [{ approvalStatus: "asc" }, { fullName: "asc" }],
    select: {
      id: true,
      fullName: true,
      phone: true,
      timezone: true,
      approvalStatus: true,
      isActive: true,
      createdAt: true,
      user: { select: { email: true, emailVerifiedAt: true } },
      tutorClasses: {
        orderBy: [{ isActive: "desc" }, { title: "asc" }],
        select: {
          id: true,
          title: true,
          isActive: true,
          scheduleNote: true,
          meetingUrl: true,
          programme: { select: { title: true, category: true } },
          _count: {
            select: {
              enrollments: true,
              assignments: true,
              handovers: true,
              scheduleSlots: true,
              materials: true,
            },
          },
        },
      },
      tutorStudentAssignments: {
        where: { isActive: true },
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          student: { select: { id: true, fullName: true } },
          classGroup: {
            select: {
              id: true,
              title: true,
              isActive: true,
              programme: { select: { title: true } },
            },
          },
        },
      },
      handovers: {
        orderBy: { createdAt: "desc" },
        take: 1,
        select: { createdAt: true },
      },
      _count: {
        select: {
          handovers: true,
          gradedSubs: true,
        },
      },
    },
  });

  const tutors = profiles.map((tutor) => {
    const isEmailVerified = Boolean(tutor.user.emailVerifiedAt);
    const isEligibleForCohorts =
      tutor.approvalStatus === "APPROVED" && tutor.isActive && isEmailVerified;

    const blockers: string[] = [];
    if (!isEmailVerified) blockers.push("Email unverified");
    if (tutor.approvalStatus !== "APPROVED") {
      blockers.push(`Approval: ${tutor.approvalStatus.toLowerCase()}`);
    }
    if (!tutor.isActive) blockers.push("Account disabled");

    const activeClasses = tutor.tutorClasses.filter((c) => c.isActive);
    const totalEnrollments = tutor.tutorClasses.reduce(
      (sum, c) => sum + c._count.enrollments,
      0,
    );
    const missingMeetingLinkCount = activeClasses.filter(
      (c) => !c.meetingUrl,
    ).length;
    const totalScheduleSlots = activeClasses.reduce(
      (sum, c) => sum + c._count.scheduleSlots,
      0,
    );
    const totalMaterials = activeClasses.reduce(
      (sum, c) => sum + c._count.materials,
      0,
    );

    const assignments = tutor.tutorStudentAssignments ?? [];
    const coTutorConnectionCount = assignments.length;
    const connectedClassIds = new Set([
      ...activeClasses.map((c) => c.id),
      ...assignments
        .filter((a) => a.classGroup.isActive)
        .map((a) => a.classGroup.id),
    ]);

    return {
      id: tutor.id,
      fullName: tutor.fullName,
      phone: tutor.phone,
      timezone: tutor.timezone,
      email: tutor.user.email,
      isEmailVerified,
      approvalStatus: tutor.approvalStatus,
      isActive: tutor.isActive,
      createdAt: tutor.createdAt,
      isEligibleForCohorts,
      blockers,
      activeClassCount: activeClasses.length,
      totalClassCount: tutor.tutorClasses.length,
      connectedCohortCount: connectedClassIds.size,
      coTutorConnectionCount,
      totalScheduleSlots,
      totalMaterials,
      totalEnrollments,
      missingMeetingLinkCount,
      handoverCount: tutor._count.handovers,
      gradedSubmissionCount: tutor._count.gradedSubs,
      lastHandoverAt: tutor.handovers[0]?.createdAt ?? null,
      classes: tutor.tutorClasses.map((c) => ({
        id: c.id,
        title: c.title,
        isActive: c.isActive,
        programmeTitle: c.programme.title,
        category: c.programme.category,
        enrollmentCount: c._count.enrollments,
        assignmentCount: c._count.assignments,
        handoverCount: c._count.handovers,
        scheduleSlotCount: c._count.scheduleSlots,
        materialCount: c._count.materials,
        hasMeetingUrl: Boolean(c.meetingUrl),
      })),
      coTutorConnections: assignments.map((a) => ({
        id: a.id,
        studentId: a.student.id,
        studentName: a.student.fullName,
        classGroupId: a.classGroup.id,
        classGroupTitle: a.classGroup.title,
        programmeTitle: a.classGroup.programme.title,
        isClassActive: a.classGroup.isActive,
      })),
    };
  });

  const summary = {
    total: tutors.length,
    ready: tutors.filter((t) => t.isEligibleForCohorts).length,
    blocked: tutors.filter((t) => !t.isEligibleForCohorts).length,
    unassigned: tutors.filter((t) => t.connectedCohortCount === 0).length,
    coTutorLinks: tutors.reduce((sum, t) => sum + t.coTutorConnectionCount, 0),
    missingLinks: tutors.reduce((sum, t) => sum + t.missingMeetingLinkCount, 0),
  };

  return { tutors, summary };
}









export async function getParentProfileData() {
  const session = await requireVerifiedPortalAccess(["PARENT"], "Profile");

  const [profile, linkedChildrenCount] = await Promise.all([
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
        user: {
          select: {
            email: true,
            emailVerifiedAt: true,
          },
        },
      },
    }),
    prisma.parentStudent.count({
      where: { parentId: session.profile.id },
    }),
  ]);

  return { profile, linkedChildrenCount };
}

export async function getStudentProfileData() {
  const session = await requireVerifiedPortalAccess(["STUDENT"], "Profile");

  const [profile, activeEnrollmentsCount] = await Promise.all([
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
        user: {
          select: {
            email: true,
            emailVerifiedAt: true,
          },
        },
      },
    }),
    prisma.enrollment.count({
      where: {
        studentId: session.profile.id,
        status: "ACTIVE",
      },
    }),
  ]);

  return { profile, activeEnrollmentsCount };
}
