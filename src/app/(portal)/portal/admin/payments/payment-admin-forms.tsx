"use client";

import { useActionState, useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  createInvoiceAction,
  reviewManualPaymentAction,
  type AdminPaymentActionState,
} from "./actions";

const INITIAL_STATE: AdminPaymentActionState = { status: "idle" };

export function CreateInvoiceForm({
  students,
  parents,
  programmes,
}: {
  students: Array<{ id: string; fullName: string }>;
  parents: Array<{ id: string; fullName: string }>;
  programmes: Array<{ id: string; title: string; feeMinor: number | null }>;
}) {
  const handledRef = useRef<AdminPaymentActionState>(INITIAL_STATE);
  const [state, formAction, pending] = useActionState(
    createInvoiceAction,
    INITIAL_STATE,
  );
  const [amountMajor, setAmountMajor] = useState("");

  useEffect(() => {
    if (state === handledRef.current || state.status === "idle") return;
    handledRef.current = state;
    if (state.status === "success") {
      toast.success(state.message ?? "Invoice created.");
      setAmountMajor("");
    } else if (state.status === "error") {
      toast.error(state.message ?? "Could not create invoice.");
    }
  }, [state]);

  const today = new Date().toISOString().slice(0, 10);

  return (
    <form action={formAction} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <label className="grid gap-1.5 text-xs font-semibold text-muted-foreground">
        Student
        <select
          name="studentId"
          required
          disabled={pending}
          className="h-10 rounded-xl border border-input bg-background px-3 text-sm font-normal text-foreground"
        >
          <option value="">Select student</option>
          {students.map((s) => (
            <option key={s.id} value={s.id}>
              {s.fullName}
            </option>
          ))}
        </select>
      </label>

      <label className="grid gap-1.5 text-xs font-semibold text-muted-foreground">
        Billable parent (optional)
        <select
          name="parentId"
          disabled={pending}
          className="h-10 rounded-xl border border-input bg-background px-3 text-sm font-normal text-foreground"
        >
          <option value="">Self-paying student</option>
          {parents.map((p) => (
            <option key={p.id} value={p.id}>
              {p.fullName}
            </option>
          ))}
        </select>
      </label>

      <label className="grid gap-1.5 text-xs font-semibold text-muted-foreground">
        Programme (optional)
        <select
          name="programmeId"
          disabled={pending}
          onChange={(e) => {
            const found = programmes.find((p) => p.id === e.target.value);
            if (found?.feeMinor && found.feeMinor > 0) {
              setAmountMajor(String(found.feeMinor / 100));
            }
          }}
          className="h-10 rounded-xl border border-input bg-background px-3 text-sm font-normal text-foreground"
        >
          <option value="">General tuition</option>
          {programmes.map((p) => (
            <option key={p.id} value={p.id}>
              {p.title}
            </option>
          ))}
        </select>
      </label>

      <label className="grid gap-1.5 text-xs font-semibold text-muted-foreground">
        Invoice title
        <input
          name="title"
          type="text"
          required
          disabled={pending}
          placeholder="e.g. Term 1 Tuition"
          className="h-10 rounded-xl border border-input bg-background px-3 text-sm font-normal text-foreground"
        />
      </label>

      <label className="grid gap-1.5 text-xs font-semibold text-muted-foreground">
        Amount (NGN)
        <input
          name="amountMajor"
          type="text"
          inputMode="decimal"
          required
          value={amountMajor}
          onChange={(e) => setAmountMajor(e.target.value)}
          disabled={pending}
          placeholder="e.g. 50000"
          className="h-10 rounded-xl border border-input bg-background px-3 text-sm font-normal text-foreground"
        />
      </label>

      <label className="grid gap-1.5 text-xs font-semibold text-muted-foreground">
        Due date
        <input
          name="dueDate"
          type="date"
          required
          defaultValue={today}
          disabled={pending}
          className="h-10 rounded-xl border border-input bg-background px-3 text-sm font-normal text-foreground"
        />
      </label>

      <input type="hidden" name="currency" value="NGN" />

      <label className="grid gap-1.5 text-xs font-semibold text-muted-foreground sm:col-span-2 lg:col-span-3">
        Notes (optional)
        <input
          name="description"
          type="text"
          disabled={pending}
          placeholder="Cohort placement or installment note"
          className="h-10 rounded-xl border border-input bg-background px-3 text-sm font-normal text-foreground"
        />
      </label>

      <div className="sm:col-span-2 lg:col-span-3">
        <Button type="submit" disabled={pending} className="h-10">
          {pending ? "Issuing…" : "Issue invoice"}
        </Button>
      </div>
    </form>
  );
}

export function ManualPaymentReviewControls({
  transactionId,
}: {
  transactionId: string;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [note, setNote] = useState("");

  function decide(decision: "APPROVE" | "REJECT") {
    startTransition(async () => {
      const res = await reviewManualPaymentAction({
        transactionId,
        decision,
        reviewNote: note,
      });
      if (res.status === "success") {
        toast.success(res.message ?? "Updated.");
        setNote("");
        router.refresh();
      } else {
        toast.error(res.message ?? "Review failed.");
      }
    });
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <input
        type="text"
        value={note}
        onChange={(e) => setNote(e.target.value)}
        disabled={pending}
        placeholder="Review note (optional)"
        className="h-9 w-48 rounded-lg border border-input bg-background px-2.5 text-xs text-foreground"
      />
      <Button
        type="button"
        size="sm"
        disabled={pending}
        onClick={() => decide("APPROVE")}
        className="h-9 bg-brand text-brand-foreground hover:bg-brand/90"
      >
        {pending ? "Working…" : "Approve"}
      </Button>
      <Button
        type="button"
        size="sm"
        variant="outline"
        disabled={pending}
        onClick={() => decide("REJECT")}
        className="h-9 text-destructive hover:bg-destructive/10"
      >
        Reject
      </Button>
    </div>
  );
}
