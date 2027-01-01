import { NextResponse } from "next/server";
import { z } from "zod";
import { requireVerifiedPortalAccess } from "@/lib/auth/session";
import {
  AVATAR_ALLOWED_TYPES,
  MAX_AVATAR_BYTES,
  buildAvatarObjectKey,
  createPresignedUploadUrl,
  type AvatarMimeType,
} from "@/lib/storage/r2";

const requestSchema = z.object({
  contentType: z.enum(
    Object.keys(AVATAR_ALLOWED_TYPES) as [AvatarMimeType, ...AvatarMimeType[]],
  ),
  fileSize: z.number().int().positive().max(MAX_AVATAR_BYTES),
});

export async function POST(request: Request) {
  const session = await requireVerifiedPortalAccess(
    ["ADMIN", "TUTOR", "PARENT", "STUDENT", "PROSPECT"],
    "Avatar upload",
  );

  const body = await request.json().catch(() => null);
  const parsed = requestSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Only JPG, PNG, or WebP images up to 2 MB are allowed." },
      { status: 400 },
    );
  }

  const key = buildAvatarObjectKey({
    profileId: session.profile.id,
    contentType: parsed.data.contentType,
  });

  try {
    const uploadUrl = await createPresignedUploadUrl({
      key,
      contentType: parsed.data.contentType,
      expiresInSeconds: 180,
    });

    return NextResponse.json({ uploadUrl, key }, { status: 200 });
  } catch (err) {
    console.error("[avatar upload-url] failed:", err);
    return NextResponse.json(
      { error: "Could not prepare upload. Please try again." },
      { status: 500 },
    );
  }
}
