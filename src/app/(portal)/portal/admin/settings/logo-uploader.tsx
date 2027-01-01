"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ImagePlus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  ACADEMY_LOGO_UPDATED_EVENT,
  BrandLogo,
  type BrandLogoMode,
} from "@/components/brand-logo";
import {
  clearLogoAction,
  createLogoUploadUrlAction,
  finalizeLogoUploadAction,
} from "./actions";

const MAX_BYTES = 2 * 1024 * 1024;
const ALLOWED = new Set(["image/png", "image/jpeg", "image/webp"]);

export function LogoUploader({
  portalName,
  initialMode = "custom",
  initialVersion,
}: {
  portalName: string;
  initialMode?: BrandLogoMode;
  initialVersion?: string | number | null;
}) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [mode, setMode] = useState<BrandLogoMode>(initialMode);
  const [version, setVersion] = useState<string | number | null>(
    initialVersion ?? null,
  );
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  useEffect(() => {
    if (initialVersion !== undefined) {
      setVersion(initialVersion);
    }
  }, [initialVersion]);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ALLOWED.has(file.type)) {
      toast.error("Please choose a PNG, JPG, or WEBP image.");
      e.target.value = "";
      return;
    }
    if (file.size > MAX_BYTES) {
      toast.error("Logo must be 2 MB or smaller.");
      e.target.value = "";
      return;
    }

    setBusy(true);
    try {
      const presign = await createLogoUploadUrlAction({
        mimeType: file.type,
        sizeBytes: file.size,
      });
      if (!presign.ok) {
        toast.error(presign.error);
        return;
      }

      const put = await fetch(presign.uploadUrl, {
        method: "PUT",
        headers: { "Content-Type": file.type },
        body: file,
      });
      if (!put.ok) {
        toast.error("Direct upload to storage failed.");
        return;
      }

      const res = await finalizeLogoUploadAction({
        storageKey: presign.storageKey,
        mimeType: file.type,
        sizeBytes: file.size,
      });
      if (res.status === "error") {
        toast.error(res.message ?? "Could not save logo.");
        return;
      }

      const nextVersion = Date.now();
      setMode("custom");
      setVersion(nextVersion);
      window.dispatchEvent(
        new CustomEvent(ACADEMY_LOGO_UPDATED_EVENT, {
          detail: { mode: "custom", version: nextVersion },
        }),
      );
      toast.success(res.message ?? "Website logo updated.");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not upload logo.");
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  async function handleClear() {
    setBusy(true);
    try {
      const res = await clearLogoAction();
      if (res.status === "error") {
        toast.error(res.message ?? "Could not clear logo.");
        return;
      }

      setMode("name-only");
      setVersion(null);
      window.dispatchEvent(
        new CustomEvent(ACADEMY_LOGO_UPDATED_EVENT, {
          detail: { mode: "name-only", version: null },
        }),
      );
      toast.success(res.message ?? "Logo cleared.");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not clear logo.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-border/70 bg-muted/30 p-3.5">
          <p className="mb-2 text-[11px] font-semibold text-muted-foreground">
            Sidebar preview
          </p>
          <div className="flex h-12 items-center rounded-lg border border-border/60 bg-card px-3">
            <BrandLogo
              name={portalName}
              variant="sidebar"
              mode={mode}
              version={version}
            />
          </div>
        </div>
        <div className="rounded-xl border border-border/70 bg-muted/30 p-3.5">
          <p className="mb-2 text-[11px] font-semibold text-muted-foreground">
            Main website header preview
          </p>
          <div className="flex h-12 items-center rounded-lg border border-border/60 bg-background px-4">
            <BrandLogo
              name={portalName}
              variant="header"
              mode={mode}
              version={version}
            />
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <input
          ref={inputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          disabled={busy}
          onChange={handleFileChange}
          className="sr-only"
          id="academy-logo-upload"
        />
        <Button
          type="button"
          disabled={busy}
          onClick={() => inputRef.current?.click()}
          className="gap-1.5 bg-brand text-brand-foreground hover:bg-brand/90"
        >
          <ImagePlus className="size-4" aria-hidden="true" />
          {busy ? "Uploading…" : "Upload new logo"}
        </Button>
        <Button
          type="button"
          variant="outline"
          disabled={busy || mode === "name-only"}
          onClick={handleClear}
          className="gap-1.5"
        >
          <Trash2 className="size-3.5" aria-hidden="true" />
          Clear logo
        </Button>
        <span className="text-xs text-muted-foreground">
          PNG, JPG, or WEBP · max 2 MB · clearing shows academy name only
        </span>
      </div>
    </div>
  );
}
