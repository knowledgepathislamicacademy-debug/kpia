"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { EmptyState } from "@/components/dashboard/empty-state";

export interface AdminAuditRecord {
  id: string;
  action: string;
  actor: string;
  subject: string;
  details: unknown;
  createdAt: Date | string;
}

const ACTION_LABELS: Record<string, string> = {
  REGISTERED: "Account registered",
  EMAIL_VERIFIED: "Email verified",
  LOGIN_SUCCEEDED: "Sign-in successful",
  LOGIN_FAILED: "Sign-in failed",
  LOGOUT: "Signed out",
  PASSWORD_RESET_REQUESTED: "Password recovery requested",
  PASSWORD_RESET_COMPLETED: "Password updated",
  ACCOUNT_BLOCKED: "Account access blocked",
  ACCOUNT_ADMINISTRATION: "Account access or role updated",
  PROFILE_ADMINISTRATION_UPDATED: "Account access or role updated",
  PROGRAMME_UPDATED: "Programme updated",
  CLASS_GROUP_UPDATED: "Cohort updated",
  TUTOR_REASSIGNED: "Tutor reassigned",
};

const AUTH_ACTIONS = new Set([
  "REGISTERED",
  "EMAIL_VERIFIED",
  "LOGIN_SUCCEEDED",
  "LOGIN_FAILED",
  "LOGOUT",
  "PASSWORD_RESET_REQUESTED",
  "PASSWORD_RESET_COMPLETED",
  "ACCOUNT_BLOCKED",
]);

type AuditFilter = "ALL" | "AUTH" | "ADMIN";

function formatDate(date: Date | string): string {
  const parsed = date instanceof Date ? date : new Date(date);
  return new Intl.DateTimeFormat("en-NG", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Africa/Lagos",
  }).format(parsed);
}

function summarizeDetails(action: string, details: unknown): string {
  if (AUTH_ACTIONS.has(action) && !details) {
    return "Authentication event";
  }

  if (details && typeof details === "object") {
    const record = details as Record<string, unknown>;
    const parts: string[] = [];

    if (typeof record.operation === "string") {
      parts.push(record.operation.replaceAll("_", " ").toLowerCase());
    }
    if (typeof record.title === "string") {
      parts.push(record.title);
    } else if (typeof record.slug === "string") {
      parts.push(record.slug);
    }
    if (record.before && record.after) {
      parts.push("access/role diff recorded");
    }
    if (typeof record.deletedRole === "string") {
      parts.push(`role: ${record.deletedRole}`);
    }

    if (parts.length) {
      return parts.join(" · ");
    }
  }

  if (action === "PROGRAMME_UPDATED") {
    return "Programme catalogue change recorded";
  }

  return "Audit metadata recorded";
}

export function AuditLogsList({ records }: { records: AdminAuditRecord[] }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<AuditFilter>("ALL");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return records.filter((record) => {
      const isAuth = AUTH_ACTIONS.has(record.action);
      if (filter === "AUTH" && !isAuth) return false;
      if (filter === "ADMIN" && isAuth) return false;

      if (!q) return true;
      const label = (
        ACTION_LABELS[record.action] ?? record.action.replaceAll("_", " ")
      ).toLowerCase();
      return (
        record.actor.toLowerCase().includes(q) ||
        record.subject.toLowerCase().includes(q) ||
        label.includes(q) ||
        record.action.toLowerCase().includes(q)
      );
    });
  }, [records, query, filter]);

  if (!records.length) {
    return (
      <div className="p-5">
        <EmptyState
          title="No audit activity yet"
          description="Authentication and administrator account events will appear here as they occur."
        />
      </div>
    );
  }

  return (
    <div className="divide-y divide-border/70">
      <div className="flex flex-col gap-3 bg-muted/20 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <label className="relative block flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by event, actor, or subject…"
            className="h-9 w-full rounded-lg border border-input bg-background pl-9 pr-3 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </label>

        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: "ALL", label: "All" },
              { id: "AUTH", label: "Auth & security" },
              { id: "ADMIN", label: "Admin changes" },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setFilter(item.id)}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                filter === item.id
                  ? "bg-brand text-white"
                  : "bg-muted text-muted-foreground hover:text-foreground"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {filtered.length ? (
        <div className="max-h-[38rem] overflow-y-auto">
          <div className="sticky top-0 z-10 hidden grid-cols-[minmax(11rem,0.9fr)_minmax(12rem,1.4fr)_minmax(10rem,0.8fr)] border-b border-border/70 bg-muted/85 px-6 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground backdrop-blur sm:grid">
            <span>Event &amp; flow</span>
            <span>Summary</span>
            <span className="text-right">Timestamp (WAT)</span>
          </div>

          <ol className="divide-y divide-border/70">
            {filtered.map((record) => {
              const isAuth = AUTH_ACTIONS.has(record.action);
              return (
                <li
                  key={record.id}
                  className="grid gap-2 px-5 py-4 sm:grid-cols-[minmax(11rem,0.9fr)_minmax(12rem,1.4fr)_minmax(10rem,0.8fr)] sm:items-center sm:px-6"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-semibold text-foreground">
                        {ACTION_LABELS[record.action] ??
                          record.action.replaceAll("_", " ").toLowerCase()}
                      </p>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          isAuth
                            ? "bg-muted text-muted-foreground"
                            : "bg-brand/10 text-brand"
                        }`}
                      >
                        {isAuth ? "Auth" : "Admin"}
                      </span>
                    </div>
                    <p className="mt-1 truncate text-xs text-muted-foreground">
                      {record.actor} → {record.subject}
                    </p>
                  </div>

                  <p className="break-words text-xs text-muted-foreground">
                    {summarizeDetails(record.action, record.details)}
                  </p>

                  <time className="text-xs text-muted-foreground sm:text-right">
                    {formatDate(record.createdAt)}
                  </time>
                </li>
              );
            })}
          </ol>
        </div>
      ) : (
        <div className="p-5">
          <EmptyState
            title="No matching audit records"
            description="Try clearing your search or switching the event filter."
          />
        </div>
      )}
    </div>
  );
}
