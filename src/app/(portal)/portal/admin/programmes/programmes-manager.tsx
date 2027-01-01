"use client";

import {
  useActionState,
  useCallback,
  useEffect,
  useRef,
  useState,
  useTransition,
} from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  Check,
  Pencil,
  Plus,
  Power,
  RefreshCw,
  Trash2,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/dashboard/empty-state";
import { ProgrammeForm } from "@/app/(portal)/portal/admin/programmes/programme-form";
import {
  deleteProgrammeAction,
  seedDefaultProgrammesAction,
  toggleProgrammeActiveAction,
  type ProgrammeActionState,
} from "@/app/(portal)/portal/admin/programmes/actions";

export interface AdminProgrammeItem {
  id: string;
  slug: string;
  title: string;
  arabicTitle: string | null;
  category: string;
  summary: string | null;
  outcomes: string | null;
  eligibility: string | null;
  scheduleSummary: string | null;
  feeMinor: number | null;
  currency: string;
  capacity: number | null;
  sortOrder: number;
  isSeasonal: boolean;
  isActive: boolean;
  _count: {
    registrations: number;
    enrollments: number;
    classes: number;
  };
}

const INITIAL_STATE: ProgrammeActionState = { status: "idle" };

function formatFee(feeMinor: number | null, currency: string): string {
  if (feeMinor === null || feeMinor <= 0) return "Fee by placement / inquiry";
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(feeMinor / 100);
}

export function ProgrammesManager({
  programmes,
}: {
  programmes: AdminProgrammeItem[];
}) {
  const router = useRouter();
  const [, startRefreshTransition] = useTransition();
  const [editing, setEditing] = useState<AdminProgrammeItem | null>(null);
  const formCardRef = useRef<HTMLDivElement>(null);
  const lastSeedStateRef = useRef<ProgrammeActionState | null>(null);

  const [seedState, seedAction, seedPending] = useActionState(
    seedDefaultProgrammesAction,
    INITIAL_STATE,
  );

  useEffect(() => {
    if (
      seedState.status === "idle" ||
      !seedState.message ||
      lastSeedStateRef.current === seedState
    ) {
      return;
    }
    lastSeedStateRef.current = seedState;

    if (seedState.status === "success") {
      toast.success(seedState.message);
      startRefreshTransition(() => {
        router.refresh();
      });
    } else if (seedState.status === "error") {
      toast.error(seedState.message);
    }
  }, [seedState, router]);

  const handleStartEdit = (programme: AdminProgrammeItem) => {
    setEditing(programme);
    formCardRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  };

  const handleSaved = useCallback(() => {
    setEditing(null);
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {editing ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setEditing(null)}
            >
              <Plus className="size-4" aria-hidden="true" />
              <span>Switch to new programme</span>
            </Button>
          ) : null}
        </div>

        <form action={seedAction}>
          <Button
            type="submit"
            variant="outline"
            size="sm"
            disabled={seedPending}
          >
            <RefreshCw
              className={`size-3.5 ${seedPending ? "animate-spin" : ""}`}
              aria-hidden="true"
            />
            <span>{seedPending ? "Syncing…" : "Sync default catalogue"}</span>
          </Button>
        </form>
      </div>

      <div ref={formCardRef}>
        <Card className="rounded-2xl border-border/80 shadow-sm">
          <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 border-b border-border/70 px-5 py-4 sm:px-6">
            <CardTitle>
              {editing ? `Edit programme: ${editing.title}` : "Create a new programme"}
            </CardTitle>
            {editing ? (
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <X className="size-3.5" aria-hidden="true" />
                <span>Cancel edit</span>
              </button>
            ) : null}
          </CardHeader>

          <CardContent className="p-5 sm:p-6">
            <ProgrammeForm
              key={editing?.id ?? "new-programme"}
              editing={editing}
              onSaved={handleSaved}
            />
          </CardContent>
        </Card>
      </div>

      {programmes.length ? (
        <ul className="space-y-3">
          {programmes.map((prog) => (
            <ProgrammeRowCard
              key={prog.id}
              programme={prog}
              isEditing={editing?.id === prog.id}
              onEdit={() => handleStartEdit(prog)}
            />
          ))}
        </ul>
      ) : (
        <EmptyState
          title="No programmes configured yet"
          description="Create a programme above or click Sync default catalogue to populate the initial tracks."
        />
      )}
    </div>
  );
}

function ProgrammeRowCard({
  programme,
  isEditing,
  onEdit,
}: {
  programme: AdminProgrammeItem;
  isEditing: boolean;
  onEdit: () => void;
}) {
  const router = useRouter();
  const [, startRefreshTransition] = useTransition();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const lastToggleStateRef = useRef<ProgrammeActionState | null>(null);
  const lastDeleteStateRef = useRef<ProgrammeActionState | null>(null);

  const [toggleState, toggleAction, togglePending] = useActionState(
    toggleProgrammeActiveAction,
    INITIAL_STATE,
  );
  const [deleteState, deleteAction, deletePending] = useActionState(
    deleteProgrammeAction,
    INITIAL_STATE,
  );

  useEffect(() => {
    if (
      toggleState.status === "idle" ||
      !toggleState.message ||
      lastToggleStateRef.current === toggleState
    ) {
      return;
    }
    lastToggleStateRef.current = toggleState;

    if (toggleState.status === "success") {
      toast.success(toggleState.message);
      startRefreshTransition(() => {
        router.refresh();
      });
    } else if (toggleState.status === "error") {
      toast.error(toggleState.message);
    }
  }, [toggleState, router]);

  useEffect(() => {
    if (
      deleteState.status === "idle" ||
      !deleteState.message ||
      lastDeleteStateRef.current === deleteState
    ) {
      return;
    }
    lastDeleteStateRef.current = deleteState;

    if (deleteState.status === "success") {
      toast.success(deleteState.message);
      setConfirmDelete(false);
      startRefreshTransition(() => {
        router.refresh();
      });
    } else if (deleteState.status === "error") {
      toast.error(deleteState.message);
      setConfirmDelete(false);
    }
  }, [deleteState, router]);

  const hasLinkedRecords =
    programme._count.registrations +
      programme._count.enrollments +
      programme._count.classes >
    0;

  return (
    <li
      className={`rounded-2xl border bg-card p-4 shadow-sm transition-colors sm:p-5 ${
        isEditing ? "border-brand ring-1 ring-brand/30" : "border-border"
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-base font-bold text-foreground">
              {programme.title}
            </h3>
            {programme.arabicTitle ? (
              <span
                dir="rtl"
                className="font-arabic text-sm font-medium text-brand"
              >
                {programme.arabicTitle}
              </span>
            ) : null}
          </div>
          <p className="text-xs text-muted-foreground">
            Slug: <code className="text-foreground">{programme.slug}</code> ·{" "}
            {programme.category} · {programme.eligibility ?? "All learners"}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span
            className={`rounded-full px-2.5 py-1 font-semibold ${
              programme.isActive
                ? "bg-brand/10 text-brand"
                : "bg-muted text-muted-foreground"
            }`}
          >
            {programme.isActive ? "Active" : "Inactive"}
          </span>
          {programme.isSeasonal ? (
            <span className="rounded-full bg-accent px-2.5 py-1 font-semibold text-accent-foreground">
              Seasonal
            </span>
          ) : null}
        </div>
      </div>

      {programme.summary ? (
        <p className="mt-3 text-sm text-muted-foreground">{programme.summary}</p>
      ) : null}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border/70 pt-3 text-xs text-muted-foreground">
        <div className="flex flex-wrap gap-x-4 gap-y-1">
          <span>
            Schedule:{" "}
            <strong className="font-medium text-foreground">
              {programme.scheduleSummary ?? "Flexible slots"}
            </strong>
          </span>
          <span>
            Fee:{" "}
            <strong className="font-medium text-foreground">
              {formatFee(programme.feeMinor, programme.currency)}
            </strong>
          </span>
          <span>
            Capacity:{" "}
            <strong className="font-medium text-foreground">
              {programme.capacity ?? "Open"}
            </strong>
          </span>
          <span>
            {programme._count.registrations} registrations ·{" "}
            {programme._count.enrollments} enrollments
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onEdit}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 text-xs font-semibold text-foreground transition-colors hover:border-brand hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Pencil className="size-3.5" aria-hidden="true" />
            <span>Edit</span>
          </button>

          <form action={toggleAction}>
            <input type="hidden" name="programmeId" value={programme.id} />
            <input
              type="hidden"
              name="nextActive"
              value={String(!programme.isActive)}
            />
            <button
              type="submit"
              disabled={togglePending}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 text-xs font-semibold text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Power className="size-3.5 text-gold" aria-hidden="true" />
              <span>
                {togglePending
                  ? "Updating…"
                  : programme.isActive
                    ? "Deactivate"
                    : "Activate"}
              </span>
            </button>
          </form>

          {!confirmDelete ? (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              disabled={hasLinkedRecords}
              title={
                hasLinkedRecords
                  ? "Cannot delete a programme with existing registrations, enrollments, or classes"
                  : "Delete programme"
              }
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 text-xs font-semibold text-destructive transition-colors hover:border-destructive/40 hover:bg-destructive/10 disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Trash2 className="size-3.5" aria-hidden="true" />
              <span>Delete</span>
            </button>
          ) : (
            <form action={deleteAction} className="inline-flex items-center gap-1">
              <input type="hidden" name="programmeId" value={programme.id} />
              <button
                type="submit"
                disabled={deletePending}
                className="inline-flex h-8 items-center gap-1 rounded-lg bg-destructive px-2.5 text-xs font-semibold text-white hover:bg-destructive/90"
              >
                <Check className="size-3.5" aria-hidden="true" />
                <span>{deletePending ? "Deleting…" : "Confirm"}</span>
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="inline-flex h-8 items-center rounded-lg border border-border px-2 text-xs text-muted-foreground hover:bg-muted"
              >
                Cancel
              </button>
            </form>
          )}
        </div>
      </div>
    </li>
  );
}
