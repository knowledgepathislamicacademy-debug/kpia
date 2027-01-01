import type { AdminRegistrationItem } from "./registration-review-row";

export interface LearnerRegistrationGroup {
  groupKey: string;
  studentName: string;
  applicantName: string;
  applicantEmail: string;
  applicantPhone: string;
  learningLevel: string | null;
  notes: string | null;
  items: AdminRegistrationItem[];
}

export function groupRegistrationsByLearner(
  registrations: AdminRegistrationItem[],
): LearnerRegistrationGroup[] {
  const groups: LearnerRegistrationGroup[] = [];
  const indexByKey = new Map<string, number>();

  for (const reg of registrations) {
    const groupKey =
      reg.studentProfileId ??
      `${reg.studentName.trim().toLowerCase()}::${reg.applicantEmail.trim().toLowerCase()}`;

    const existingIndex = indexByKey.get(groupKey);
    if (existingIndex !== undefined) {
      groups[existingIndex].items.push(reg);
      continue;
    }

    indexByKey.set(groupKey, groups.length);
    groups.push({
      groupKey,
      studentName: reg.studentName,
      applicantName: reg.applicantName,
      applicantEmail: reg.applicantEmail,
      applicantPhone: reg.applicantPhone,
      learningLevel: reg.learningLevel,
      notes: reg.notes,
      items: [reg],
    });
  }

  return groups;
}
