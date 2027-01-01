"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  CalendarPlus,
  CheckCircle2,
  Clock,
  Download,
  ExternalLink,
  FileUp,
  FolderOpen,
  Link2Off,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import {
  MAX_SCHEDULE_NOTE_LENGTH,
  SCHEDULE_DAYS,
  formatDurationLabel,
  formatMinutesToWatLabel,
  normalizeMeetingUrl,
} from "@/lib/schedules/meeting-url";
import {
  createMaterialUploadUrlAction,
  createScheduleSlotAction,
  deleteMaterialAction,
  finalizeMaterialAction,
  updateClassMeetingLinkAction,
  type ScheduleActionState,
} from "./schedule-actions";

const INITIAL_STATE: ScheduleActionState = { status: "idle" };
const MAX_MATERIAL_BYTES = 25 * 1024 * 1024;
const ALLOWED_MATERIAL_MIME_TYPES = new Set([
  "application/pdf",
  "image/png",
  "image/jpeg",
  "image/webp",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  "audio/mpeg",
  "audio/mp4",
  "audio/webm",
]);

export interface ScheduleSlotItem {
  id: string;
  dayOfWeek: string;
  startMinutes: number;
  durationMinutes: number;
  timezone: string;
  topicLabel: string | null;
  studentName: string | null;
}

export interface LearningMaterialItem {
  id: string;
  title: string;
  mimeType: string;
  sizeBytes: number;
  scheduleSlotId: string | null;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  return `${(kb / 1024).toFixed(1)} MB`;
}

export function TutorScheduleEditor({
  classGroup,
}: {
  classGroup: {
    id: string;
    title: string;
    programmeTitle?: string;
    scheduleNote: string | null;
    durationMinutes: number | null;
    meetingUrl: string | null;
    students: Array<{ id: string; fullName: string }>;
    scheduleSlots: ScheduleSlotItem[];
    materials: LearningMaterialItem[];
  };
}) {
  const router = useRouter();
  const handledRef = useRef<ScheduleActionState>(INITIAL_STATE);
  const slotHandledRef = useRef<ScheduleActionState>(INITIAL_STATE);
  const slotFormRef = useRef<HTMLFormElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [state, formAction, pending] = useActionState(
    updateClassMeetingLinkAction,
    INITIAL_STATE,
  );
  const [slotState, slotFormAction, slotPending] = useActionState(
    createScheduleSlotAction,
    INITIAL_STATE,
  );

  const [scheduleNote, setScheduleNote] = useState(
    classGroup.scheduleNote ?? "",
  );
  const [meetingUrl, setMeetingUrl] = useState(classGroup.meetingUrl ?? "");
  const [clientError, setClientError] = useState<string | null>(null);

  // Material upload state
  const [materialTitle, setMaterialTitle] = useState("");
  const [materialSlotId, setMaterialSlotId] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadingMaterial, setUploadingMaterial] = useState(false);
  const [materialError, setMaterialError] = useState<string | null>(null);

  // Material delete confirmation & loading state
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingMaterialId, setDeletingMaterialId] = useState<string | null>(
    null,
  );

  const totalSlotMinutes = classGroup.scheduleSlots.reduce(
    (sum, slot) => sum + slot.durationMinutes,
    0,
  );
  const headerDurationLabel =
    formatDurationLabel(
      totalSlotMinutes > 0 ? totalSlotMinutes : classGroup.durationMinutes,
    ) ?? "";

  useEffect(() => {
    if (state === handledRef.current || state.status === "idle") return;
    handledRef.current = state;
    setClientError(null);
    if (state.status === "success") {
      toast.success(state.message ?? "Schedule saved.");
      router.refresh();
    } else if (state.status === "error") {
      toast.error(state.message ?? "Could not save schedule.");
    }
  }, [state, router]);

  useEffect(() => {
    if (slotState === slotHandledRef.current || slotState.status === "idle")
      return;
    slotHandledRef.current = slotState;
    if (slotState.status === "success") {
      toast.success(slotState.message ?? "Time slot saved.");
      slotFormRef.current?.reset();
      router.refresh();
    } else if (slotState.status === "error") {
      toast.error(slotState.message ?? "Could not save time slot.");
    }
  }, [slotState, router]);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    const trimmedNote = scheduleNote.trim();
    if (trimmedNote.length > MAX_SCHEDULE_NOTE_LENGTH) {
      event.preventDefault();
      setClientError(
        `Schedule note must be ${MAX_SCHEDULE_NOTE_LENGTH} characters or fewer.`,
      );
      return;
    }

    try {
      const normalizedUrl = normalizeMeetingUrl(meetingUrl);

      const hasAnyValue = Boolean(
        trimmedNote || classGroup.durationMinutes || normalizedUrl,
      );
      const hadExistingValue = Boolean(
        classGroup.scheduleNote ||
          classGroup.durationMinutes ||
          classGroup.meetingUrl,
      );

      if (!hasAnyValue && !hadExistingValue) {
        event.preventDefault();
        setClientError(
          "Enter at least a schedule note or meeting URL before saving.",
        );
        return;
      }

      const unchanged =
        (classGroup.scheduleNote ?? "") === trimmedNote &&
        (classGroup.meetingUrl ?? "") === (normalizedUrl ?? "");

      if (unchanged) {
        event.preventDefault();
        setClientError("No schedule changes detected.");
        return;
      }

      setClientError(null);
    } catch (err) {
      event.preventDefault();
      setClientError(
        err instanceof Error
          ? err.message
          : "Please check your schedule fields.",
      );
    }
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0] ?? null;
    setMaterialError(null);

    if (!file) {
      setSelectedFile(null);
      return;
    }

    if (file.size > MAX_MATERIAL_BYTES) {
      setSelectedFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      setMaterialError("File exceeds the 25 MB limit.");
      return;
    }

    if (file.type && !ALLOWED_MATERIAL_MIME_TYPES.has(file.type)) {
      setSelectedFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      setMaterialError(
        "Unsupported file type. Use PDF, DOCX, PPTX, PNG, JPG, WEBP, or audio.",
      );
      return;
    }

    setSelectedFile(file);
  }

  async function handleMaterialUpload(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMaterialError(null);

    if (!selectedFile) {
      setMaterialError("Choose a file to upload.");
      return;
    }

    const mimeType = selectedFile.type || "application/octet-stream";
    if (!ALLOWED_MATERIAL_MIME_TYPES.has(mimeType)) {
      setMaterialError("Unsupported file format.");
      return;
    }

    setUploadingMaterial(true);
    try {
      const titleToUse =
        materialTitle.trim() || selectedFile.name.replace(/\.[^.]+$/, "");

      const presign = await createMaterialUploadUrlAction({
        classGroupId: classGroup.id,
        scheduleSlotId: materialSlotId || null,
        title: titleToUse,
        fileName: selectedFile.name,
        mimeType,
        sizeBytes: selectedFile.size,
      });

      if (!presign.ok) {
        setMaterialError(presign.error);
        toast.error(presign.error);
        return;
      }

      const putRes = await fetch(presign.uploadUrl, {
        method: "PUT",
        headers: {
          "Content-Type": mimeType,
        },
        body: selectedFile,
      });

      if (!putRes.ok) {
        const msg = "Direct upload to storage failed. Please retry.";
        setMaterialError(msg);
        toast.error(msg);
        return;
      }

      const finalized = await finalizeMaterialAction({
        classGroupId: classGroup.id,
        scheduleSlotId: materialSlotId || null,
        title: titleToUse,
        storageKey: presign.storageKey,
        mimeType,
        sizeBytes: selectedFile.size,
      });

      if (finalized.status === "error") {
        const msg = finalized.message ?? "Could not attach material.";
        setMaterialError(msg);
        toast.error(msg);
        return;
      }

      toast.success(finalized.message ?? "Learning material attached.");
      setMaterialTitle("");
      setMaterialSlotId("");
      setSelectedFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      router.refresh();
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Upload failed unexpectedly.";
      setMaterialError(msg);
      toast.error(msg);
    } finally {
      setUploadingMaterial(false);
    }
  }

  async function handleDeleteMaterial(materialId: string) {
    setMaterialError(null);
    setDeletingMaterialId(materialId);
    try {
      const res = await deleteMaterialAction({
        classGroupId: classGroup.id,
        materialId,
      });

      if (res.status === "error") {
        const msg = res.message ?? "Could not delete material.";
        setMaterialError(msg);
        toast.error(msg);
        return;
      }

      toast.success(res.message ?? "Material deleted and storage freed.");
      setConfirmDeleteId(null);
      router.refresh();
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Delete failed unexpectedly.";
      setMaterialError(msg);
      toast.error(msg);
    } finally {
      setDeletingMaterialId(null);
    }
  }

  const displayedError =
    clientError ?? (state.status === "error" ? state.message : null);

  const slotLabelById = new Map(
    classGroup.scheduleSlots.map((slot) => [
      slot.id,
      `${slot.dayOfWeek} ${formatMinutesToWatLabel(slot.startMinutes)}`,
    ]),
  );

  return (
    <Card className="rounded-2xl border-border/80 shadow-sm">
      <CardHeader className="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 px-5 py-3.5 sm:px-6">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="text-sm font-bold text-foreground">
            {classGroup.title}
          </h3>
          {classGroup.programmeTitle ? (
            <span className="text-xs text-muted-foreground">
              · {classGroup.programmeTitle}
            </span>
          ) : null}
          {headerDurationLabel ? (
            <span
              title={
                totalSlotMinutes > 0
                  ? "Total scheduled slot time"
                  : "Cohort default duration"
              }
              className="inline-flex items-center gap-1 rounded-full bg-gold/15 px-2.5 py-0.5 text-[11px] font-semibold text-foreground"
            >
              <Clock className="size-3 text-gold" aria-hidden="true" />
              {headerDurationLabel}
            </span>
          ) : null}
        </div>

        <div className="flex items-center gap-2">
          {classGroup.meetingUrl ? (
            <>
              <span className="inline-flex items-center gap-1 rounded-full bg-brand/15 px-2.5 py-0.5 text-[11px] font-semibold text-brand">
                <CheckCircle2 className="size-3" aria-hidden="true" />
                Link ready
              </span>
              <a
                href={classGroup.meetingUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-full border border-border bg-background px-2.5 py-0.5 text-[11px] font-semibold text-foreground transition-colors hover:bg-muted"
              >
                <span>Join session</span>
                <ExternalLink className="size-3" aria-hidden="true" />
              </a>
            </>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground">
              <Link2Off className="size-3" aria-hidden="true" />
              No link set
            </span>
          )}
        </div>
      </CardHeader>

      <CardContent className="space-y-6 p-5 sm:p-6">
        {/* Zone 1: Notes & meeting link */}
        <div className="space-y-3">
          <form
            action={formAction}
            onSubmit={handleSubmit}
            noValidate
            className="grid gap-4 md:grid-cols-[minmax(0,1.25fr)_minmax(0,1.65fr)_auto] md:items-end"
          >
            <input type="hidden" name="classGroupId" value={classGroup.id} />
            {classGroup.durationMinutes !== null ? (
              <input
                type="hidden"
                name="durationMinutes"
                value={String(classGroup.durationMinutes)}
              />
            ) : null}

            <label className="grid gap-1.5 text-xs font-semibold text-muted-foreground">
              Days &amp; time note
              <input
                name="scheduleNote"
                value={scheduleNote}
                onChange={(e) => {
                  setScheduleNote(e.target.value);
                  if (clientError) setClientError(null);
                }}
                maxLength={MAX_SCHEDULE_NOTE_LENGTH}
                disabled={pending}
                placeholder="e.g. Mon / Wed · 5:00 PM WAT"
                className="h-10 rounded-xl border border-input bg-background px-3 text-sm font-normal text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </label>

            <label className="grid gap-1.5 text-xs font-semibold text-muted-foreground">
              Meeting URL (https://)
              <input
                name="meetingUrl"
                type="url"
                inputMode="url"
                value={meetingUrl}
                onChange={(e) => {
                  setMeetingUrl(e.target.value);
                  if (clientError) setClientError(null);
                }}
                disabled={pending}
                placeholder="https://meet.google.com/... or Zoom link"
                className="h-10 rounded-xl border border-input bg-background px-3 text-sm font-normal text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </label>

            <Button
              type="submit"
              disabled={pending}
              className="h-10 bg-brand px-5 text-brand-foreground hover:bg-brand/90"
            >
              {pending ? "Saving…" : "Save"}
            </Button>
          </form>

          {displayedError ? (
            <p
              role="alert"
              aria-live="polite"
              className="text-xs font-medium text-destructive"
            >
              {displayedError}
            </p>
          ) : null}
        </div>

        {/* Zone 2: Day-anchored time slots */}
        <div className="space-y-3 rounded-2xl border border-border/70 bg-muted/25 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="inline-flex items-center gap-1.5 text-xs font-bold text-foreground">
              <CalendarPlus className="size-4 text-brand" aria-hidden="true" />
              Day-anchored time slots ({classGroup.scheduleSlots.length})
            </p>
            <span className="text-[11px] text-muted-foreground">
              Wall-clock WAT · Tutor overlap blocked
            </span>
          </div>

          {classGroup.scheduleSlots.length ? (
            <div className="flex flex-wrap gap-2">
              {classGroup.scheduleSlots.map((slot) => (
                <span
                  key={slot.id}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-border/80 bg-card px-3 py-1.5 text-xs"
                >
                  <span className="font-mono font-semibold text-brand">
                    {slot.dayOfWeek}
                  </span>
                  <span className="font-medium text-foreground">
                    {formatMinutesToWatLabel(slot.startMinutes)}
                  </span>
                  <span className="text-muted-foreground">
                    ({slot.durationMinutes}m)
                  </span>
                  {slot.studentName ? (
                    <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] text-foreground">
                      {slot.studentName}
                    </span>
                  ) : null}
                  {slot.topicLabel ? (
                    <span className="text-[11px] text-muted-foreground">
                      · {slot.topicLabel}
                    </span>
                  ) : null}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-xs text-muted-foreground">
              No recurring time slots added for this cohort yet.
            </p>
          )}

          <form
            ref={slotFormRef}
            action={slotFormAction}
            className="grid gap-2.5 pt-1 sm:grid-cols-2 lg:grid-cols-[100px_120px_105px_minmax(0,1fr)_minmax(0,1fr)_auto] lg:items-end"
          >
            <input type="hidden" name="classGroupId" value={classGroup.id} />

            <label className="grid gap-1 text-[11px] font-semibold text-muted-foreground">
              Day
              <select
                name="dayOfWeek"
                defaultValue="MON"
                disabled={slotPending}
                className="h-9 rounded-lg border border-input bg-background px-2 text-xs text-foreground"
              >
                {SCHEDULE_DAYS.map((day) => (
                  <option key={day} value={day}>
                    {day}
                  </option>
                ))}
              </select>
            </label>

            <label className="grid gap-1 text-[11px] font-semibold text-muted-foreground">
              Start (WAT)
              <input
                name="startTime"
                type="time"
                defaultValue="17:00"
                required
                disabled={slotPending}
                className="h-9 rounded-lg border border-input bg-background px-2 text-xs text-foreground"
              />
            </label>

            <label className="grid gap-1 text-[11px] font-semibold text-muted-foreground">
              Duration (m)
              <input
                name="durationMinutes"
                type="number"
                min={15}
                max={360}
                defaultValue={classGroup.durationMinutes ?? 60}
                disabled={slotPending}
                className="h-9 rounded-lg border border-input bg-background px-2 text-xs text-foreground"
              />
            </label>

            <label className="grid gap-1 text-[11px] font-semibold text-muted-foreground">
              Learner (optional)
              <select
                name="studentId"
                defaultValue=""
                disabled={slotPending}
                className="h-9 rounded-lg border border-input bg-background px-2 text-xs text-foreground"
              >
                <option value="">Whole cohort</option>
                {classGroup.students.map((student) => (
                  <option key={student.id} value={student.id}>
                    {student.fullName}
                  </option>
                ))}
              </select>
            </label>

            <label className="grid gap-1 text-[11px] font-semibold text-muted-foreground">
              Topic (optional)
              <input
                name="topicLabel"
                maxLength={120}
                disabled={slotPending}
                placeholder="e.g. Tajweed review"
                className="h-9 rounded-lg border border-input bg-background px-2.5 text-xs text-foreground"
              />
            </label>

            <Button
              type="submit"
              variant="secondary"
              size="sm"
              disabled={slotPending}
              className="h-9 px-3.5 text-xs"
            >
              {slotPending ? "Adding…" : "Add slot"}
            </Button>
          </form>
        </div>

        {/* Zone 3: Pre-schedule learning materials (R2) */}
        <div className="space-y-3 rounded-2xl border border-border/70 bg-card p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="inline-flex items-center gap-1.5 text-xs font-bold text-foreground">
              <FolderOpen className="size-4 text-gold" aria-hidden="true" />
              Pre-schedule learning materials ({classGroup.materials.length})
            </p>
            <span className="text-[11px] text-muted-foreground">
              PDF, DOCX, PPTX, images &amp; audio · up to 25 MB
            </span>
          </div>

          <form
            onSubmit={handleMaterialUpload}
            className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_minmax(0,1.3fr)_auto] lg:items-end"
          >
            <label className="grid gap-1 text-[11px] font-semibold text-muted-foreground">
              Material title
              <input
                value={materialTitle}
                onChange={(e) => setMaterialTitle(e.target.value)}
                disabled={uploadingMaterial}
                placeholder="e.g. Week 2 worksheet"
                className="h-9 rounded-lg border border-input bg-background px-2.5 text-xs text-foreground"
              />
            </label>

            <label className="grid gap-1 text-[11px] font-semibold text-muted-foreground">
              Attach to slot (optional)
              <select
                value={materialSlotId}
                onChange={(e) => setMaterialSlotId(e.target.value)}
                disabled={uploadingMaterial}
                className="h-9 rounded-lg border border-input bg-background px-2 text-xs text-foreground"
              >
                <option value="">Cohort-wide</option>
                {classGroup.scheduleSlots.map((slot) => (
                  <option key={slot.id} value={slot.id}>
                    {slot.dayOfWeek} ·{" "}
                    {formatMinutesToWatLabel(slot.startMinutes)}
                  </option>
                ))}
              </select>
            </label>

            <label className="grid gap-1 text-[11px] font-semibold text-muted-foreground">
              File
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.png,.jpg,.jpeg,.webp,.docx,.pptx,.mp3,.mp4,.webm"
                disabled={uploadingMaterial}
                onChange={handleFileChange}
                className="h-9 rounded-lg border border-input bg-background px-2 py-1.5 text-xs text-foreground file:mr-2 file:rounded-md file:border-0 file:bg-muted file:px-2 file:py-0.5 file:text-[11px] file:font-semibold"
              />
            </label>

            <Button
              type="submit"
              size="sm"
              disabled={uploadingMaterial || !selectedFile}
              className="h-9 gap-1.5 px-3.5 text-xs"
            >
              <FileUp className="size-3.5" aria-hidden="true" />
              {uploadingMaterial ? "Uploading…" : "Upload"}
            </Button>
          </form>

          {materialError ? (
            <p role="alert" className="text-xs font-medium text-destructive">
              {materialError}
            </p>
          ) : null}

          {classGroup.materials.length ? (
            <ul className="divide-y divide-border/60 rounded-xl border border-border/70 bg-muted/20">
              {classGroup.materials.map((material) => {
                const slotLabel = material.scheduleSlotId
                  ? slotLabelById.get(material.scheduleSlotId)
                  : null;
                const isConfirming = confirmDeleteId === material.id;
                const isDeleting = deletingMaterialId === material.id;

                return (
                  <li
                    key={material.id}
                    className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium text-foreground">
                        {material.title}
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        {formatBytes(material.sizeBytes)}
                        {slotLabel ? ` · ${slotLabel}` : " · Cohort-wide"}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <a
                        href={`/api/materials/${material.id}/download`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-lg border border-border bg-background px-2.5 py-1 text-[11px] font-semibold text-foreground transition-colors hover:bg-muted"
                      >
                        <Download className="size-3" aria-hidden="true" />
                        Download
                      </a>

                      {isConfirming ? (
                        <>
                          <Button
                            type="button"
                            size="sm"
                            variant="destructive"
                            disabled={isDeleting}
                            onClick={() => handleDeleteMaterial(material.id)}
                            className="h-7 px-2 text-[11px]"
                          >
                            {isDeleting ? "Deleting…" : "Confirm"}
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            disabled={isDeleting}
                            onClick={() => setConfirmDeleteId(null)}
                            className="h-7 px-2 text-[11px]"
                          >
                            Cancel
                          </Button>
                        </>
                      ) : (
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          disabled={Boolean(deletingMaterialId)}
                          onClick={() => setConfirmDeleteId(material.id)}
                          aria-label={`Delete ${material.title}`}
                          className="h-7 px-2 text-[11px] text-destructive hover:bg-destructive/10 hover:text-destructive"
                        >
                          <Trash2 className="size-3.5" aria-hidden="true" />
                          Delete
                        </Button>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="text-xs text-muted-foreground">
              No materials uploaded for this cohort yet.
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
