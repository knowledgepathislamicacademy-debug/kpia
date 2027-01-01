"use client";

import { useActionState, useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Check, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  deleteAdminUserAction,
  updateAdminUserAction,
  type AdminUserActionState,
} from "@/app/(portal)/portal/admin/users/actions";
import type { AccountApprovalStatus, UserRole } from "@/generated/prisma/client";

const INITIAL_STATE: AdminUserActionState = { status: "idle" };

export interface AdminUserRecord {
  id: string;
  fullName: string;
  phone: string;
  role: UserRole;
  approvalStatus: AccountApprovalStatus;
  isActive: boolean;
  createdAt: Date;
  user: { email: string; emailVerifiedAt: Date | null };
}

function formatJoinedDate(date: Date): string {
  return new Intl.DateTimeFormat("en-NG", {
    dateStyle: "medium",
    timeZone: "Africa/Lagos",
  }).format(date);
}

export function UserAdminRow({
  user,
  isSelf,
}: {
  user: AdminUserRecord;
  isSelf: boolean;
}) {
  const router = useRouter();
  const [, startRefreshTransition] = useTransition();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const handledUpdateRef = useRef<AdminUserActionState>(INITIAL_STATE);
  const handledDeleteRef = useRef<AdminUserActionState>(INITIAL_STATE);

  const [updateState, updateAction, updatePending] = useActionState(
    updateAdminUserAction,
    INITIAL_STATE,
  );
  const [deleteState, deleteAction, deletePending] = useActionState(
    deleteAdminUserAction,
    INITIAL_STATE,
  );

  useEffect(() => {
    if (updateState === handledUpdateRef.current || updateState.status === "idle") {
      return;
    }
    handledUpdateRef.current = updateState;

    if (updateState.status === "success") {
      toast.success(updateState.message ?? "Account updated.");
      startRefreshTransition(() => {
        router.refresh();
      });
    } else if (updateState.status === "error") {
      toast.error(updateState.message ?? "Could not update account.");
    }
  }, [updateState, router]);

  useEffect(() => {
    if (deleteState === handledDeleteRef.current || deleteState.status === "idle") {
      return;
    }
    handledDeleteRef.current = deleteState;

    if (deleteState.status === "success") {
      toast.success(deleteState.message ?? "Account deleted.");
      setConfirmDelete(false);
      startRefreshTransition(() => {
        router.refresh();
      });
    } else if (deleteState.status === "error") {
      toast.error(deleteState.message ?? "Could not delete account.");
      setConfirmDelete(false);
    }
  }, [deleteState, router]);

  const stateKey = `${user.id}-${user.role}-${user.approvalStatus}-${String(user.isActive)}`;
  const formId = `user-access-form-${user.id}`;

  return (
    <tr
      key={stateKey}
      className="block border-b border-border/80 bg-card p-4 last:border-b-0 md:table-row md:p-0"
    >
      {/* Account Identity */}
      <td className="block align-top md:table-cell md:px-4 md:py-4 lg:px-5">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-sm font-semibold text-foreground">{user.fullName}</p>
            {isSelf ? (
              <span className="rounded-full bg-brand/10 px-2 py-0.5 text-[11px] font-semibold text-brand">
                You
              </span>
            ) : null}
          </div>
          <p className="mt-0.5 break-all text-xs text-muted-foreground">
            {user.user.email}
          </p>
          <p className="mt-0.5 text-xs text-muted-foreground">{user.phone}</p>
        </div>
      </td>

      {/* Verification & Joined */}
      <td className="mt-3 block align-top md:mt-0 md:table-cell md:px-3 md:py-4 lg:px-4">
        <div className="flex flex-wrap items-center gap-2 md:flex-col md:items-start md:gap-1">
          <span
            className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
              user.user.emailVerifiedAt
                ? "bg-brand/10 text-brand"
                : "bg-accent text-accent-foreground"
            }`}
          >
            {user.user.emailVerifiedAt ? "Verified" : "Unverified"}
          </span>
          <time className="text-xs text-muted-foreground">
            {formatJoinedDate(user.createdAt)}
          </time>
        </div>
      </td>

      {/* Role */}
      <td className="mt-3 block align-top md:mt-0 md:table-cell md:px-3 md:py-4 lg:px-4">
        <label className="grid gap-1 text-xs font-semibold text-muted-foreground md:block">
          <span className="md:sr-only">Role</span>
          <select
            form={formId}
            name="role"
            defaultValue={user.role}
            disabled={isSelf || updatePending}
            aria-label={`Role for ${user.fullName}`}
            className="h-9 w-full rounded-lg border border-input bg-background px-2.5 text-xs font-medium text-foreground disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:w-32"
          >
            <option value="PROSPECT">Prospect</option>
            <option value="PARENT">Parent</option>
            <option value="STUDENT">Student</option>
            <option value="TUTOR">Tutor</option>
            <option value="ADMIN">Administrator</option>
          </select>
        </label>
      </td>

      {/* Approval Status */}
      <td className="mt-3 block align-top md:mt-0 md:table-cell md:px-3 md:py-4 lg:px-4">
        <label className="grid gap-1 text-xs font-semibold text-muted-foreground md:block">
          <span className="md:sr-only">Approval status</span>
          <select
            form={formId}
            name="approvalStatus"
            defaultValue={user.approvalStatus}
            disabled={isSelf || updatePending}
            aria-label={`Approval status for ${user.fullName}`}
            className="h-9 w-full rounded-lg border border-input bg-background px-2.5 text-xs font-medium text-foreground disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:w-28"
          >
            <option value="PENDING">Pending</option>
            <option value="APPROVED">Approved</option>
            <option value="REJECTED">Rejected</option>
          </select>
        </label>
      </td>

      {/* Account Access */}
      <td className="mt-3 block align-top md:mt-0 md:table-cell md:px-3 md:py-4 lg:px-4">
        <label className="grid gap-1 text-xs font-semibold text-muted-foreground md:block">
          <span className="md:sr-only">Account access</span>
          <select
            form={formId}
            name="isActive"
            defaultValue={String(user.isActive)}
            disabled={isSelf || updatePending}
            aria-label={`Account access for ${user.fullName}`}
            className="h-9 w-full rounded-lg border border-input bg-background px-2.5 text-xs font-medium text-foreground disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:w-24"
          >
            <option value="true">Active</option>
            <option value="false">Disabled</option>
          </select>
        </label>
      </td>

      {/* Actions */}
      <td className="mt-4 block align-top md:mt-0 md:table-cell md:px-4 md:py-4 md:text-right lg:px-5">
        <form id={formId} action={updateAction} className="hidden">
          <input type="hidden" name="profileId" value={user.id} />
        </form>

        <div className="flex flex-wrap items-center gap-2 md:justify-end">
          <Button
            type="submit"
            form={formId}
            size="sm"
            disabled={updatePending || isSelf}
            className="h-9"
          >
            {updatePending ? "Saving…" : "Save"}
          </Button>

          {!isSelf ? (
            !confirmDelete ? (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                disabled={deletePending}
                aria-label={`Delete account for ${user.fullName}`}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 text-xs font-semibold text-destructive transition-colors hover:border-destructive/40 hover:bg-destructive/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Trash2 className="size-3.5" aria-hidden="true" />
                <span className="md:sr-only">Delete</span>
              </button>
            ) : (
              <form action={deleteAction} className="inline-flex items-center gap-1">
                <input type="hidden" name="profileId" value={user.id} />
                <button
                  type="submit"
                  disabled={deletePending}
                  className="inline-flex h-9 items-center gap-1 rounded-lg bg-destructive px-2.5 text-xs font-semibold text-white hover:bg-destructive/90"
                >
                  <Check className="size-3.5" aria-hidden="true" />
                  <span>{deletePending ? "Deleting…" : "Confirm"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="inline-flex h-9 items-center rounded-lg border border-border px-2 text-xs text-muted-foreground hover:bg-muted"
                >
                  Cancel
                </button>
              </form>
            )
          ) : null}
        </div>
      </td>
    </tr>
  );
}
