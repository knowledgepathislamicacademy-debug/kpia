import { NextResponse } from "next/server";
import { requireVerifiedPortalAccess } from "@/lib/auth/session";
import { getAdminAuditRecords } from "@/lib/dashboard/data";

function escapeCsvCell(value: unknown): string {
  const str =
    value === null || value === undefined
      ? ""
      : typeof value === "object"
        ? JSON.stringify(value)
        : String(value);

  // Neutralize CSV formula injection (=, +, -, @) and escape quotes
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${safe.replaceAll('"', '""')}"`;
}

export async function GET() {
  await requireVerifiedPortalAccess(["ADMIN"], "Audit logs");

  const records = await getAdminAuditRecords();

  const header = ["ID", "Action", "Actor", "Subject", "Details", "Created At (UTC)"];
  const rows = records.map((r) => [
    escapeCsvCell(r.id),
    escapeCsvCell(r.action),
    escapeCsvCell(r.actor),
    escapeCsvCell(r.subject),
    escapeCsvCell(r.details),
    escapeCsvCell(
      r.createdAt instanceof Date ? r.createdAt.toISOString() : r.createdAt,
    ),
  ]);

  const csv = [header.join(","), ...rows.map((row) => row.join(","))].join("\r\n");
  const dateStamp = new Date().toISOString().slice(0, 10);

  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="audit-logs-${dateStamp}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
