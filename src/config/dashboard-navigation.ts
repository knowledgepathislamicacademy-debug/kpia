import {
  Activity,
  BookOpen,
  CalendarDays,
  ClipboardCheck,
  FileText,
  GraduationCap,
  LayoutDashboard,
  LifeBuoy,
  Receipt,
  Settings,
  UserRound,
  Users,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { UserRole } from "@/generated/prisma/client";

export interface DashboardNavItem {
  id: string;
  label: string;
  href: string;
  icon: LucideIcon;
  children?: Array<{ id: string; label: string; href: string }>;
}

export const DASHBOARD_NAVIGATION: Record<UserRole, DashboardNavItem[]> = {
  ADMIN: [
    { id: "overview", label: "Overview", href: "/portal/admin", icon: LayoutDashboard },
    { id: "users", label: "Users", href: "/portal/admin/users", icon: Users },
    { id: "programmes", label: "Programmes", href: "/portal/admin/programmes", icon: BookOpen },
    { id: "tutors", label: "Tutors", href: "/portal/admin/tutors", icon: UserRound },
    { id: "students", label: "Students", href: "/portal/admin/students", icon: GraduationCap },
    { id: "classes", label: "Classes", href: "/portal/admin/classes", icon: ClipboardCheck },
    { id: "submissions", label: "Submissions", href: "/portal/admin/submissions", icon: FileText },
    { id: "attendance", label: "Attendance", href: "/portal/admin/attendance", icon: Activity },
    { id: "registrations", label: "Registrations", href: "/portal/admin/registrations", icon: FileText },
    { id: "payments", label: "Payments", href: "/portal/admin/payments", icon: Receipt },
    { id: "settings", label: "Settings", href: "/portal/admin/settings", icon: Settings },
    { id: "audit-logs", label: "Audit logs", href: "/portal/admin/audit-logs", icon: Activity },
  ],

  TUTOR: [
    { id: "overview", label: "Overview", href: "/portal/tutor", icon: LayoutDashboard },
    { id: "classes", label: "My classes", href: "/portal/tutor/classes", icon: BookOpen },
    { id: "students", label: "Students", href: "/portal/tutor/students", icon: Users },
    { id: "schedule", label: "Schedule", href: "/portal/tutor/schedule", icon: CalendarDays },
    { id: "assignments", label: "Assignments", href: "/portal/tutor/assignments", icon: ClipboardCheck },
    { id: "attendance", label: "Attendance", href: "/portal/tutor/attendance", icon: Activity },
    { id: "profile", label: "Profile", href: "/portal/tutor/profile", icon: UserRound },
  ],
  PARENT: [
    { id: "overview", label: "Overview", href: "/portal/parent", icon: LayoutDashboard },
    { id: "children", label: "My children", href: "/portal/parent/children", icon: Users },
    { id: "programmes", label: "Programmes", href: "/portal/parent/programmes", icon: BookOpen },
    { id: "schedule", label: "Schedule", href: "/portal/parent/schedule", icon: CalendarDays },
    { id: "payments", label: "Payments", href: "/portal/parent/payments", icon: Receipt },
    { id: "notifications", label: "Notifications", href: "/portal/parent/notifications", icon: Activity },
    { id: "profile", label: "Profile", href: "/portal/parent/profile", icon: UserRound },
  ],
  STUDENT: [
    { id: "overview", label: "Overview", href: "/portal/student", icon: LayoutDashboard },
    { id: "classes", label: "My classes", href: "/portal/student/classes", icon: BookOpen },
    { id: "schedule", label: "Schedule", href: "/portal/student/schedule", icon: CalendarDays },
    { id: "assignments", label: "Assignments", href: "/portal/student/assignments", icon: ClipboardCheck },
    { id: "submissions", label: "Submissions", href: "/portal/student/submissions", icon: FileText },
    { id: "profile", label: "Profile", href: "/portal/student/profile", icon: UserRound },
  ],
  PROSPECT: [
    { id: "overview", label: "Overview", href: "/portal/prospect", icon: LayoutDashboard },
    { id: "free-sessions", label: "Free sessions", href: "/portal/prospect/free-sessions", icon: BookOpen },
    { id: "registrations", label: "My registrations", href: "/portal/prospect/registrations", icon: ClipboardCheck },
    { id: "session-details", label: "Session details", href: "/portal/prospect/session-details", icon: LifeBuoy },
    { id: "profile", label: "Profile", href: "/portal/prospect/profile", icon: UserRound },
  ],
};

export const DASHBOARD_ROLE_LABELS: Record<UserRole, string> = {
  ADMIN: "Academy administrator",
  TUTOR: "Tutor workspace",
  PARENT: "Parent workspace",
  STUDENT: "Student workspace",
  PROSPECT: "Prospective learner",
};
