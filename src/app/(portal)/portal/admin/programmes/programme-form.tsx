"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  upsertProgrammeAction,
  type ProgrammeActionState,
} from "@/app/(portal)/portal/admin/programmes/actions";
import type { AdminProgrammeItem } from "@/app/(portal)/portal/admin/programmes/programmes-manager";
import { slugifyProgrammeTitle } from "@/validations/slug";

const INITIAL_STATE: ProgrammeActionState = { status: "idle" };

export function ProgrammeForm({
  editing,
  onSaved,
}: {
  editing?: AdminProgrammeItem | null;
  onSaved?: () => void;
}) {
  const router = useRouter();
  const [formResetKey, setFormResetKey] = useState(0);
  const [title, setTitle] = useState(editing?.title ?? "");
  const [slug, setSlug] = useState(editing?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(editing));

  const submitSeqRef = useRef(0);
  const handledSeqRef = useRef(0);
  const onSavedRef = useRef(onSaved);
  onSavedRef.current = onSaved;

  const [state, formAction, pending] = useActionState(
    upsertProgrammeAction,
    INITIAL_STATE,
  );

  useEffect(() => {
    setTitle(editing?.title ?? "");
    setSlug(editing?.slug ?? "");
    setSlugTouched(Boolean(editing));
    handledSeqRef.current = submitSeqRef.current;
  }, [editing]);

  useEffect(() => {
    if (pending) return;
    if (state.status === "idle" || !state.message) return;
    if (handledSeqRef.current >= submitSeqRef.current) return;

    handledSeqRef.current = submitSeqRef.current;

    if (state.status === "error") {
      toast.error(state.message);
      return;
    }

    toast.success(state.message);
    router.refresh();

    if (editing) {
      onSavedRef.current?.();
    } else {
      setTitle("");
      setSlug("");
      setSlugTouched(false);
      setFormResetKey((prev) => prev + 1);
    }
  }, [state, pending, editing, router]);

  function handleTitleChange(nextTitle: string) {
    setTitle(nextTitle);
    if (!slugTouched) {
      setSlug(slugifyProgrammeTitle(nextTitle));
    }
  }

  return (
    <form
      key={`${editing?.id ?? "new"}-${formResetKey}`}
      action={formAction}
      onSubmitCapture={() => {
        submitSeqRef.current += 1;
      }}
      className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
    >
      <input type="hidden" name="id" value={editing?.id ?? ""} />

      <label className="grid gap-1.5 text-xs font-semibold text-muted-foreground">
        Title
        <input
          name="title"
          required
          value={title}
          onChange={(e) => handleTitleChange(e.target.value)}
          placeholder="e.g. Weekend Tajweed Cohort"
          className="h-10 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
        {state.fieldErrors?.title ? (
          <span className="text-[11px] font-medium text-destructive">
            {state.fieldErrors.title}
          </span>
        ) : null}
      </label>

      <div className="grid gap-1.5 text-xs font-semibold text-muted-foreground">
        <div className="flex items-center justify-between gap-2">
          <label htmlFor="programme-slug">Slug (unique URL key)</label>
          {slugTouched ? (
            <button
              type="button"
              onClick={() => {
                setSlugTouched(false);
                setSlug(slugifyProgrammeTitle(title));
              }}
              className="text-[11px] font-medium text-brand hover:underline"
            >
              Auto from title
            </button>
          ) : null}
        </div>
        <input
          id="programme-slug"
          name="slug"
          required
          value={slug}
          onChange={(e) => {
            setSlugTouched(true);
            setSlug(slugifyProgrammeTitle(e.target.value));
          }}
          placeholder="e.g. weekend-tajweed-cohort"
          className="h-10 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
        {state.fieldErrors?.slug ? (
          <span className="text-[11px] font-medium text-destructive">
            {state.fieldErrors.slug}
          </span>
        ) : null}
      </div>

      <label className="grid gap-1.5 text-xs font-semibold text-muted-foreground">
        Category
        <input
          name="category"
          required
          defaultValue={editing?.category ?? ""}
          placeholder="Quran / Arabic / Islamic Studies"
          className="h-10 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
        {state.fieldErrors?.category ? (
          <span className="text-[11px] font-medium text-destructive">
            {state.fieldErrors.category}
          </span>
        ) : null}
      </label>

      <label className="grid gap-1.5 text-xs font-semibold text-muted-foreground">
        Arabic title (optional)
        <input
          name="arabicTitle"
          dir="rtl"
          defaultValue={editing?.arabicTitle ?? ""}
          placeholder="عنوان البرنامج"
          className="h-10 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
      </label>

      <label className="grid gap-1.5 text-xs font-semibold text-muted-foreground">
        Eligibility / audience
        <input
          name="eligibility"
          defaultValue={editing?.eligibility ?? ""}
          placeholder="e.g. Kids, Teens & Adults"
          className="h-10 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
      </label>

      <label className="grid gap-1.5 text-xs font-semibold text-muted-foreground">
        Schedule summary
        <input
          name="scheduleSummary"
          defaultValue={editing?.scheduleSummary ?? ""}
          placeholder="e.g. Sat & Sun · 4:00 PM WAT"
          className="h-10 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
      </label>

      <label className="grid gap-1.5 text-xs font-semibold text-muted-foreground sm:col-span-2 lg:col-span-3">
        Summary
        <input
          name="summary"
          defaultValue={editing?.summary ?? ""}
          placeholder="Brief overview of the programme and learning focus"
          className="h-10 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
      </label>

      <label className="grid gap-1.5 text-xs font-semibold text-muted-foreground sm:col-span-2 lg:col-span-3">
        Learning outcomes / highlights (optional)
        <input
          name="outcomes"
          defaultValue={editing?.outcomes ?? ""}
          placeholder="e.g. Individualized pacing • Documented Surah handover logs"
          className="h-10 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
      </label>

      <label className="grid gap-1.5 text-xs font-semibold text-muted-foreground">
        Fee in minor units (e.g. kobo, optional)
        <input
          name="feeMinor"
          type="number"
          min={0}
          defaultValue={editing?.feeMinor ?? ""}
          placeholder="e.g. 1500000 for ₦15,000"
          className="h-10 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
        {state.fieldErrors?.feeMinor ? (
          <span className="text-[11px] font-medium text-destructive">
            {state.fieldErrors.feeMinor}
          </span>
        ) : null}
      </label>

      <label className="grid gap-1.5 text-xs font-semibold text-muted-foreground">
        Capacity (optional)
        <input
          name="capacity"
          type="number"
          min={1}
          defaultValue={editing?.capacity ?? ""}
          placeholder="e.g. 25"
          className="h-10 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
        {state.fieldErrors?.capacity ? (
          <span className="text-[11px] font-medium text-destructive">
            {state.fieldErrors.capacity}
          </span>
        ) : null}
      </label>

      <label className="grid gap-1.5 text-xs font-semibold text-muted-foreground">
        Display order
        <input
          name="sortOrder"
          type="number"
          defaultValue={editing?.sortOrder ?? 0}
          className="h-10 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
        {state.fieldErrors?.sortOrder ? (
          <span className="text-[11px] font-medium text-destructive">
            {state.fieldErrors.sortOrder}
          </span>
        ) : null}
      </label>

      <label className="grid gap-1.5 text-xs font-semibold text-muted-foreground">
        Seasonal track
        <select
          name="isSeasonal"
          defaultValue={editing ? String(editing.isSeasonal) : "false"}
          className="h-10 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <option value="false">Core / Ongoing</option>
          <option value="true">Seasonal / Term Cohort</option>
        </select>
      </label>

      <label className="grid gap-1.5 text-xs font-semibold text-muted-foreground">
        Visibility status
        <select
          name="isActive"
          defaultValue={editing ? String(editing.isActive) : "true"}
          className="h-10 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <option value="true">Active (Visible on public site)</option>
          <option value="false">Inactive (Hidden from public site)</option>
        </select>
      </label>

      <div className="flex flex-wrap items-center justify-between gap-3 sm:col-span-2 lg:col-span-3">
        <div aria-live="polite" className="text-xs">
          {state.status !== "idle" ? (
            <p
              role={state.status === "error" ? "alert" : "status"}
              className={
                state.status === "error"
                  ? "font-medium text-destructive"
                  : "font-medium text-brand"
              }
            >
              {state.message}
            </p>
          ) : null}
        </div>

        <Button type="submit" disabled={pending} className="h-10 w-full sm:w-auto">
          {pending
            ? "Saving…"
            : editing
              ? "Update programme"
              : "Create programme"}
        </Button>
      </div>
    </form>
  );
}
