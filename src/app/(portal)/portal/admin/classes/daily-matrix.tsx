"use client";

import { useMemo, useState } from "react";
import {
  ArrowUpRight,
  CalendarDays,
  Clock,
  FolderOpen,
  GraduationCap,
  LayoutGrid,
  List,
  Search,
  Users,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const DAYS = ["ALL", "MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"] as const;

const TIME_BANDS = [
  { id: "MORNING", label: "08:00–12:00 WAT", start: 8 * 60, end: 12 * 60 },
  { id: "AFTERNOON", label: "12:00–17:00 WAT", start: 12 * 60, end: 17 * 60 },
  { id: "EVENING", label: "17:00–21:00 WAT", start: 17 * 60, end: 21 * 60 },
] as const;

export interface MatrixTutorOption {
  id: string;
  fullName: string;
}

export interface MatrixClassItem {
  id: string;
  title: string;
  programmeTitle: string;
  leadTutorId: string;
  leadTutorName: string;
  isActive: boolean;
  scheduleNote: string | null;
  studentCount: number;
  studentNames: string[];
  materialCount?: number;
  tutorIds: string[];
  tutorNames: string[];
  slots: Array<{
    id: string;
    dayOfWeek: string;
    startMinutes: number;
    durationMinutes: number;
    topicLabel: string | null;
  }>;
}

function formatMinutes(mins: number): string {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  const suffix = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, "0")} ${suffix}`;
}

export function AdminDailyMatrix({
  classes,
  tutors = [],
}: {
  classes: MatrixClassItem[];
  tutors?: MatrixTutorOption[];
}) {
  const [selectedDay, setSelectedDay] = useState<(typeof DAYS)[number]>("ALL");
  const [statusFilter, setStatusFilter] = useState<
    "ALL" | "ACTIVE" | "INACTIVE"
  >("ALL");
  const [selectedTutorId, setSelectedTutorId] = useState<string>("ALL");
  const [query, setQuery] = useState("");
  const [viewMode, setViewMode] = useState<"MATRIX" | "LIST">("MATRIX");

  const tutorOptions = useMemo(() => {
    if (tutors.length) return tutors;
    const map = new Map<string, string>();
    for (const cls of classes) {
      map.set(cls.leadTutorId, cls.leadTutorName);
      cls.tutorIds.forEach((id, idx) => {
        if (cls.tutorNames[idx]) map.set(id, cls.tutorNames[idx]);
      });
    }
    return Array.from(map.entries())
      .map(([id, fullName]) => ({ id, fullName }))
      .sort((a, b) => a.fullName.localeCompare(b.fullName));
  }, [classes, tutors]);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();

    return classes
      .filter((cls) => {
        if (statusFilter === "ACTIVE" && !cls.isActive) return false;
        if (statusFilter === "INACTIVE" && cls.isActive) return false;
        if (
          selectedTutorId !== "ALL" &&
          cls.leadTutorId !== selectedTutorId &&
          !cls.tutorIds.includes(selectedTutorId)
        ) {
          return false;
        }
        if (selectedDay !== "ALL") {
          const hasSlotOnDay = cls.slots.some((s) => s.dayOfWeek === selectedDay);
          if (!hasSlotOnDay) return false;
        }
        if (q) {
          const matchCohort = cls.title.toLowerCase().includes(q);
          const matchProgramme = cls.programmeTitle.toLowerCase().includes(q);
          const matchTutor = cls.tutorNames.some((n) =>
            n.toLowerCase().includes(q),
          );
          const matchStudent = cls.studentNames.some((n) =>
            n.toLowerCase().includes(q),
          );
          if (!matchCohort && !matchProgramme && !matchTutor && !matchStudent) {
            return false;
          }
        }
        return true;
      })
      .map((cls) => ({
        ...cls,
        visibleSlots:
          selectedDay === "ALL"
            ? cls.slots
            : cls.slots.filter((s) => s.dayOfWeek === selectedDay),
      }));
  }, [classes, selectedDay, statusFilter, selectedTutorId, query]);

  return (
    <Card className="rounded-2xl border-border/80 shadow-sm">
      <CardHeader className="space-y-3 border-b border-border/70 px-5 py-4 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <CardTitle className="inline-flex items-center gap-2 text-base">
              <CalendarDays className="size-4 text-brand" aria-hidden="true" />
              Daily timetable matrix (active &amp; inactive)
            </CardTitle>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Wall-clock WAT bands · {rows.length} matching{" "}
              {rows.length === 1 ? "cohort" : "cohorts"}
            </p>
          </div>

          <div className="flex items-center gap-1 rounded-xl border border-border bg-muted/40 p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setViewMode("MATRIX")}
              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 font-semibold transition-colors ${
                viewMode === "MATRIX"
                  ? "bg-card text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <LayoutGrid className="size-3.5" aria-hidden="true" />
              Matrix
            </button>
            <button
              type="button"
              onClick={() => setViewMode("LIST")}
              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 font-semibold transition-colors ${
                viewMode === "LIST"
                  ? "bg-card text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <List className="size-3.5" aria-hidden="true" />
              Slots
            </button>
          </div>
        </div>

        {/* Filter bar */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative min-w-[200px]">
              <Search
                className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search cohort, tutor, learner…"
                aria-label="Search cohort, tutor, or learner"
                className="h-8 w-full rounded-lg border border-input bg-background pl-8 pr-2.5 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>

            <div className="flex rounded-lg border border-border bg-muted/40 p-0.5">
              {(["ALL", "ACTIVE", "INACTIVE"] as const).map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  className={`rounded-md px-2.5 py-1 font-semibold transition-colors ${
                    statusFilter === status
                      ? "bg-card text-foreground shadow-xs"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {status === "ALL"
                    ? "All"
                    : status === "ACTIVE"
                      ? "Active"
                      : "Inactive"}
                </button>
              ))}
            </div>

            <select
              aria-label="Filter by tutor"
              value={selectedTutorId}
              onChange={(e) => setSelectedTutorId(e.target.value)}
              className="h-8 rounded-lg border border-input bg-background px-2.5 text-xs font-medium text-foreground"
            >
              <option value="ALL">All tutors</option>
              {tutorOptions.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.fullName}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap gap-1">
            {DAYS.map((day) => (
              <button
                key={day}
                type="button"
                onClick={() => setSelectedDay(day)}
                className={`rounded-lg px-2 py-1 font-semibold transition-colors ${
                  selectedDay === day
                    ? "bg-brand text-brand-foreground"
                    : "border border-border bg-background text-muted-foreground hover:text-foreground"
                }`}
              >
                {day}
              </button>
            ))}
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-0">
        {rows.length ? (
          viewMode === "MATRIX" ? (
            <div className="overflow-x-auto">
              <div className="min-w-[780px] divide-y divide-border/70 text-xs">
                <div className="grid grid-cols-[minmax(220px,1.35fr)_repeat(3,minmax(0,1fr))_96px] bg-muted/35 px-5 py-2.5 text-[11px] font-semibold text-muted-foreground sm:px-6">
                  <div>Cohort &amp; roster</div>
                  {TIME_BANDS.map((band) => (
                    <div key={band.id} className="px-2">
                      {band.label}
                    </div>
                  ))}
                  <div className="text-right">Action</div>
                </div>

                {rows.map((cls) => (
                  <div
                    key={cls.id}
                    className="grid grid-cols-[minmax(220px,1.35fr)_repeat(3,minmax(0,1fr))_96px] items-start gap-2 px-5 py-3.5 sm:px-6"
                  >
                    <div className="space-y-1 pr-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <p className="text-sm font-bold text-foreground">
                          {cls.title}
                        </p>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                            cls.isActive
                              ? "bg-brand/15 text-brand"
                              : "bg-muted text-muted-foreground"
                          }`}
                        >
                          {cls.isActive ? "Active" : "Inactive"}
                        </span>
                      </div>
                      <p className="text-[11px] text-muted-foreground">
                        {cls.programmeTitle}
                      </p>
                      <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                        {(cls.tutorNames.length
                          ? cls.tutorNames
                          : [cls.leadTutorName]
                        ).map((name) => (
                          <span
                            key={name}
                            className="inline-flex items-center gap-1 rounded-full bg-gold/15 px-2 py-0.5 text-[10px] font-medium text-foreground"
                          >
                            <GraduationCap
                              className="size-3 text-gold"
                              aria-hidden="true"
                            />
                            {name}
                          </span>
                        ))}
                        <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                          <Users className="size-3 text-brand" aria-hidden="true" />
                          {cls.studentCount}
                        </span>
                        {typeof cls.materialCount === "number" ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                            <FolderOpen
                              className="size-3 text-gold"
                              aria-hidden="true"
                            />
                            {cls.materialCount}
                          </span>
                        ) : null}
                      </div>
                    </div>

                    {TIME_BANDS.map((band) => {
                      const bandSlots = cls.visibleSlots.filter(
                        (s) =>
                          s.startMinutes >= band.start &&
                          s.startMinutes < band.end,
                      );
                      return (
                        <div key={band.id} className="space-y-1.5 px-2">
                          {bandSlots.length ? (
                            bandSlots.map((slot) => (
                              <div
                                key={slot.id}
                                className="rounded-xl border border-border/80 bg-muted/35 px-2.5 py-1.5"
                              >
                                <p className="font-mono text-[11px] font-semibold text-foreground">
                                  {slot.dayOfWeek} ·{" "}
                                  {formatMinutes(slot.startMinutes)}
                                </p>
                                <p className="text-[10px] text-muted-foreground">
                                  {slot.durationMinutes}m
                                  {slot.topicLabel ? ` · ${slot.topicLabel}` : ""}
                                </p>
                              </div>
                            ))
                          ) : (
                            <span className="text-[11px] text-muted-foreground/60">
                              —
                            </span>
                          )}
                        </div>
                      );
                    })}

                    <div className="flex justify-end">
                      <a
                        href={`#cohort-${cls.id}`}
                        className="inline-flex items-center gap-1 rounded-lg border border-border bg-background px-2.5 py-1 text-[11px] font-semibold text-foreground hover:bg-muted"
                      >
                        Inspect
                        <ArrowUpRight className="size-3" aria-hidden="true" />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="divide-y divide-border/70 text-xs">
              {rows.map((cls) => (
                <div
                  key={cls.id}
                  className="flex flex-wrap items-start justify-between gap-4 px-5 py-3.5 sm:px-6"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-bold text-foreground">
                        {cls.title}
                      </p>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          cls.isActive
                            ? "bg-brand/15 text-brand"
                            : "bg-muted text-muted-foreground"
                        }`}
                      >
                        {cls.isActive ? "Active" : "Inactive"}
                      </span>
                    </div>
                    <p className="text-muted-foreground">
                      {cls.programmeTitle} ·{" "}
                      {cls.tutorNames.length
                        ? cls.tutorNames.join(", ")
                        : cls.leadTutorName}{" "}
                      · {cls.studentCount} placed
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {cls.visibleSlots.length ? (
                      cls.visibleSlots.map((slot) => (
                        <span
                          key={slot.id}
                          className="inline-flex items-center gap-1 rounded-lg border border-border/80 bg-muted/40 px-2.5 py-1 font-mono text-[11px] text-foreground"
                        >
                          <Clock className="size-3 text-brand" />
                          {slot.dayOfWeek} {formatMinutes(slot.startMinutes)}{" "}
                          WAT ({slot.durationMinutes}m)
                        </span>
                      ))
                    ) : (
                      <span className="text-[11px] text-muted-foreground">
                        {cls.scheduleNote ?? "No day slots set"}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )
        ) : (
          <p className="p-5 text-sm text-muted-foreground sm:p-6">
            No classes match the selected day, tutor, status, or search filters.
          </p>
        )}
      </CardContent>
    </Card>
  );
}
