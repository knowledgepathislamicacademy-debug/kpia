import "server-only";

import { randomUUID } from "node:crypto";
import {
  DeleteObjectCommand,
  GetObjectCommand,
  HeadObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

const ACCOUNT_ID = process.env.CLOUDFLARE_ACCOUNT_ID;
const ACCESS_KEY_ID = process.env.R2_ACCESS_KEY_ID;
const SECRET_ACCESS_KEY = process.env.R2_SECRET_ACCESS_KEY;
export const R2_BUCKET_NAME = process.env.R2_BUCKET_NAME ?? "";
export const MATERIAL_ALLOWED_TYPES = new Set([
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

export const MAX_MATERIAL_BYTES = 25 * 1024 * 1024; // 25 MB

export function buildMaterialObjectKey(params: {
  classGroupId: string;
  studentId?: string | null;
  fileName: string;
}): string {
  const safe = sanitizeFileName(params.fileName);
  const scopeSegment = params.studentId?.trim() || "cohort";
  return `materials/${params.classGroupId}/${scopeSegment}/${randomUUID()}-${safe}`;
}

export function isMaterialKeySafe(key: string): boolean {
  if (!key || key.includes("..") || key.includes("\\")) return false;
  return /^materials\/[a-zA-Z0-9_-]+\/[a-zA-Z0-9_-]+\/[0-9a-fA-F-]{36}-[a-zA-Z0-9._-]+$/.test(
    key,
  );
}



export const FILE_ALLOWED_TYPES = new Set([
  "application/pdf",
  "image/png",
  "image/jpeg",
  "image/webp",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
]);

export const VOICE_ALLOWED_TYPES = new Set([
  "audio/webm",
  "audio/mp4",
  "audio/x-m4a",
  "audio/ogg",
  "audio/mpeg",
]);

export const AVATAR_ALLOWED_TYPES = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
} as const;

export type AvatarMimeType = keyof typeof AVATAR_ALLOWED_TYPES;

export const MAX_FILE_BYTES = 15 * 1024 * 1024; // 15 MB
export const MAX_VOICE_BYTES = 25 * 1024 * 1024; // 25 MB
export const MAX_AVATAR_BYTES = 2 * 1024 * 1024; // 2 MB

let cachedClient: S3Client | null = null;

export function isR2Configured(): boolean {
  return Boolean(
    ACCOUNT_ID && ACCESS_KEY_ID && SECRET_ACCESS_KEY && R2_BUCKET_NAME,
  );
}

export function getR2Client(): S3Client {
  if (!isR2Configured()) {
    throw new Error("Cloudflare R2 environment variables are not configured.");
  }

  if (!cachedClient) {
    cachedClient = new S3Client({
      region: "auto",
      endpoint: `https://${ACCOUNT_ID}.r2.cloudflarestorage.com`,
      credentials: {
        accessKeyId: ACCESS_KEY_ID!,
        secretAccessKey: SECRET_ACCESS_KEY!,
      },
    });
  }
  return cachedClient;
}

export function sanitizeFileName(raw: string): string {
  const base = raw.trim().replace(/[^a-zA-Z0-9._-]/g, "_");
  return base.slice(0, 80) || "attachment";
}

export function buildSubmissionObjectKey(params: {
  classGroupId: string;
  assignmentId: string;
  studentId: string;
  fileName: string;
}): string {
  const safe = sanitizeFileName(params.fileName);
  return `submissions/${params.classGroupId}/${params.assignmentId}/${params.studentId}/${randomUUID()}-${safe}`;
}

export function buildFeedbackAudioKey(params: {
  submissionId: string;
  fileName: string;
}): string {
  const safe = sanitizeFileName(params.fileName);
  return `feedback/${params.submissionId}/${randomUUID()}-${safe}`;
}

export function buildAvatarObjectKey(params: {
  profileId: string;
  contentType: AvatarMimeType;
}): string {
  const ext = AVATAR_ALLOWED_TYPES[params.contentType];
  return `avatars/${params.profileId}/${randomUUID()}.${ext}`;
}

export function isAvatarKeyForProfile(key: string, profileId: string): boolean {
  const prefix = `avatars/${profileId}/`;
  return (
    Boolean(key) &&
    key.startsWith(prefix) &&
    !key.includes("..") &&
    /^avatars\/[^/]+\/[0-9a-fA-F-]{36}\.(jpg|png|webp)$/.test(key)
  );
}

export async function createPresignedUploadUrl(params: {
  key: string;
  contentType: string;
  expiresInSeconds?: number;
}): Promise<string> {
  const client = getR2Client();
  const command = new PutObjectCommand({
    Bucket: R2_BUCKET_NAME,
    Key: params.key,
    ContentType: params.contentType,
  });
  return getSignedUrl(client, command, {
    expiresIn: params.expiresInSeconds ?? 180,
  });
}

export async function createPresignedDownloadUrl(params: {
  key: string;
  expiresInSeconds?: number;
}): Promise<string> {
  const client = getR2Client();
  const command = new GetObjectCommand({
    Bucket: R2_BUCKET_NAME,
    Key: params.key,
  });
  return getSignedUrl(client, command, {
    expiresIn: params.expiresInSeconds ?? 120,
  });
}

export async function headObjectInR2(key: string): Promise<{
  exists: boolean;
  contentLength?: number;
  contentType?: string;
}> {
  const client = getR2Client();
  try {
    const res = await client.send(
      new HeadObjectCommand({
        Bucket: R2_BUCKET_NAME,
        Key: key,
      }),
    );
    return {
      exists: true,
      contentLength: res.ContentLength,
      contentType: res.ContentType,
    };
  } catch (err: unknown) {
    const errObj =
      typeof err === "object" && err !== null
        ? (err as {
            name?: string;
            Code?: string;
            $metadata?: { httpStatusCode?: number };
          })
        : null;
    const status = errObj?.$metadata?.httpStatusCode;
    const code = errObj?.Code ?? errObj?.name;

    if (status === 404 || code === "NotFound" || code === "NoSuchKey") {
      return { exists: false };
    }
    throw err;
  }
}

export async function deleteObjectFromR2(key: string): Promise<void> {
  if (!key) return;
  const client = getR2Client();
  await client.send(
    new DeleteObjectCommand({
      Bucket: R2_BUCKET_NAME,
      Key: key,
    }),
  );
}


export const LOGO_ALLOWED_TYPES = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
} as const;

export type LogoMimeType = keyof typeof LOGO_ALLOWED_TYPES;
export const MAX_LOGO_BYTES = 2 * 1024 * 1024; // 2 MB

export function buildLogoObjectKey(contentType: LogoMimeType): string {
  const ext = LOGO_ALLOWED_TYPES[contentType];
  return `branding/logo/${randomUUID()}.${ext}`;
}

export function isLogoKeySafe(key: string): boolean {
  return (
    Boolean(key) &&
    !key.includes("..") &&
    /^branding\/logo\/[0-9a-fA-F-]{36}\.(jpg|png|webp)$/.test(key)
  );
}
