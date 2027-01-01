"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Trash2 } from "lucide-react";
import { deleteSubmissionAction } from "../assignment-actions";

export function TutorDeleteSubmissionButton({
  submissionId,
}: {
  submissionId: string;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function handleDelete() {
    if (
      !window.confirm(
        "Delete this submission and permanently remove its attachment from storage?",
      )
    ) {
      return;
    }

    startTransition(async () => {
      const res = await deleteSubmissionAction(submissionId);
      if (res.status === "error") {
        toast.error(res.message ?? "Could not delete submission.");
        return;
      }
      toast.success(res.message ?? "Submission deleted.");
      router.refresh();
    });
  }

  return (
    <button
      type="button"
      disabled={isPending}
      onClick={handleDelete}
      className="inline-flex items-center gap-1 rounded-md border border-border bg-background px-2.5 py-1 text-[11px] font-medium text-destructive hover:bg-destructive/10 disabled:opacity-50"
    >
      <Trash2 className="size-3" aria-hidden="true" />
      {isPending ? "Deleting…" : "Delete"}
    </button>
  );
}
