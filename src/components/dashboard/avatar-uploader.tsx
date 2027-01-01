"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Camera, Loader2, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { UserAvatar } from "@/components/dashboard/user-avatar";
import {
  removeAvatarAction,
  saveAvatarPathAction,
} from "@/lib/profile/avatar-actions";

const MAX_BYTES = 2 * 1024 * 1024;
const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

export function AvatarUploader({
  profileId,
  fullName,
  initialAvatarPath,
}: {
  profileId: string;
  fullName: string;
  initialAvatarPath?: string | null;
}) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [avatarPath, setAvatarPath] = useState<string | null>(
    initialAvatarPath ?? null,
  );
  const [uploading, setUploading] = useState(false);
  const [, startRefreshTransition] = useTransition();

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_TYPES.has(file.type)) {
      toast.error("Please select a JPG, PNG, or WebP image.");
      event.target.value = "";
      return;
    }

    if (file.size > MAX_BYTES) {
      toast.error("Image must be 2 MB or smaller.");
      event.target.value = "";
      return;
    }

    setUploading(true);
    try {
      const presignRes = await fetch("/api/profile/avatar/upload-url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contentType: file.type,
          fileSize: file.size,
        }),
      });

      const presignData = (await presignRes.json()) as {
        uploadUrl?: string;
        key?: string;
        error?: string;
      };

      if (!presignRes.ok || !presignData.uploadUrl || !presignData.key) {
        throw new Error(presignData.error ?? "Could not start upload.");
      }

      const uploadRes = await fetch(presignData.uploadUrl, {
        method: "PUT",
        headers: { "Content-Type": file.type },
        body: file,
      });

      if (!uploadRes.ok) {
        throw new Error("Upload to storage failed.");
      }

      const saved = await saveAvatarPathAction(presignData.key);
      if (saved.status === "error") {
        throw new Error(saved.message);
      }

      setAvatarPath(saved.avatarPath ?? presignData.key);
      toast.success(saved.message);
      startRefreshTransition(() => {
        router.refresh();
      });
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not update profile picture.",
      );
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  }

  async function handleRemove() {
    setUploading(true);
    try {
      const result = await removeAvatarAction();
      if (result.status === "error") {
        throw new Error(result.message);
      }
      setAvatarPath(null);
      toast.success(result.message);
      startRefreshTransition(() => {
        router.refresh();
      });
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not remove profile picture.",
      );
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-4">
      <UserAvatar
        profileId={profileId}
        fullName={fullName}
        avatarPath={avatarPath}
        size="xl"
      />

      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFileChange}
            className="hidden"
            aria-label="Upload profile picture"
          />

          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={uploading}
            onClick={() => inputRef.current?.click()}
            className="h-9"
          >
            {uploading ? (
              <Loader2 className="mr-1.5 size-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <Camera className="mr-1.5 size-3.5" aria-hidden="true" />
            )}
            {avatarPath ? "Change photo" : "Upload photo"}
          </Button>

          {avatarPath ? (
            <button
              type="button"
              disabled={uploading}
              onClick={handleRemove}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border px-3 text-xs font-medium text-destructive transition-colors hover:border-destructive/40 hover:bg-destructive/10 disabled:opacity-50"
            >
              <Trash2 className="size-3.5" aria-hidden="true" />
              Remove
            </button>
          ) : null}
        </div>

        <p className="text-[11px] text-muted-foreground">
          JPG, PNG, or WebP. Max size 2 MB.
        </p>
      </div>
    </div>
  );
}
