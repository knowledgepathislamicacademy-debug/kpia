export interface PlacementCandidateClass {
  id: string;
  title: string;
  programmeId: string;
  scheduleNote: string | null;
  isActive: boolean;
  enrollmentCount: number;
  programmeCapacity: number | null;
  tutorEligible: boolean;
  tutorName: string;
}

export interface PlacementResult {
  matched: PlacementCandidateClass | null;
  reason: string;
  ineligibleReasons: string[];
  score: number;
}

function normalize(text: string | null | undefined): string {
  return (text ?? "").trim().toLowerCase();
}

export function evaluatePlacementRule(
  enrollment: {
    programmeId: string;
    levelNote: string | null;
  },
  classes: PlacementCandidateClass[],
): PlacementResult {
  const level = normalize(enrollment.levelNote);
  const ineligibleReasons: string[] = [];

  const eligible = classes
    .filter((cls) => {
      if (cls.programmeId !== enrollment.programmeId) return false;
      if (!cls.isActive) {
        ineligibleReasons.push(`${cls.title}: cohort is archived`);
        return false;
      }
      if (!cls.tutorEligible) {
        ineligibleReasons.push(`${cls.title}: assigned tutor is not active/approved`);
        return false;
      }
      if (
        cls.programmeCapacity !== null &&
        cls.enrollmentCount >= cls.programmeCapacity
      ) {
        ineligibleReasons.push(
          `${cls.title}: at capacity (${cls.enrollmentCount}/${cls.programmeCapacity})`,
        );
        return false;
      }
      return true;
    })
    .map((cls) => {
      let score = 10;
      const haystack = `${normalize(cls.title)} ${normalize(cls.scheduleNote)}`;

      if (level && haystack.includes(level)) {
        score += 20;
      }

      // Prefer less-crowded cohorts when scores tie
      score -= Math.min(cls.enrollmentCount, 10) * 0.5;

      return { cls, score };
    })
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return a.cls.enrollmentCount - b.cls.enrollmentCount;
    });

  if (!eligible.length) {
    return {
      matched: null,
      score: 0,
      reason:
        "No safe automatic match found for this programme. Use manual override or create a new cohort.",
      ineligibleReasons,
    };
  }

  const best = eligible[0];
  const levelMatched =
    Boolean(level) &&
    `${normalize(best.cls.title)} ${normalize(best.cls.scheduleNote)}`.includes(
      level,
    );

  return {
    matched: best.cls,
    score: best.score,
    reason: levelMatched
      ? `Matched programme, level note ("${enrollment.levelNote}"), approved tutor, and lowest load.`
      : `Matched programme, approved tutor, and lowest current load (${best.cls.enrollmentCount} enrolled).`,
    ineligibleReasons,
  };
}
