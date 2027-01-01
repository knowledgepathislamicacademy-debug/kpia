import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireVerifiedPortalAccess } from "@/lib/auth/session";
import { createPresignedDownloadUrl } from "@/lib/storage/r2";

export async function GET(
  _request: Request,
  context: { params: Promise<{ profileId: string }> },
) {
  await requireVerifiedPortalAccess(
    ["ADMIN", "TUTOR", "PARENT", "STUDENT", "PROSPECT"],
    "Avatar",
  );

  const { profileId } = await context.params;
  if (!profileId) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const profile = await prisma.profile.findUnique({
    where: { id: profileId },
    select: { avatarPath: true },
  });

  if (!profile?.avatarPath) {
    return NextResponse.json({ error: "No avatar set" }, { status: 404 });
  }

  try {
    const signedUrl = await createPresignedDownloadUrl({
      key: profile.avatarPath,
      expiresInSeconds: 300,
    });

    return NextResponse.redirect(signedUrl, {
      status: 302,
      headers: { "Cache-Control": "private, max-age=240" },
    });
  } catch (err) {
    console.error("[avatar download] failed:", err);
    return NextResponse.json(
      { error: "Could not load avatar." },
      { status: 500 },
    );
  }
}
