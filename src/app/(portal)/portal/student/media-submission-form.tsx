"use client";

import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { FileCheck2, FileUp, Mic, Square, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { finalizeMediaSubmissionAction } from "../tutor/assignment-actions";

const ACCEPT_FILES =
  ".pdf,.png,.jpg,.jpeg,.webp,.docx,application/pdf,image/png,image/jpeg,image/webp,application/vnd.openxmlformats-officedocument.wordprocessingml.document";

const EXTENSION_MIME_MAP: Record<string, string> = {
  pdf: "application/pdf",
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  webp: "image/webp",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
};

function resolveFileMimeType(file: File): string {
  if (file.type) return file.type;
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  return EXTENSION_MIME_MAP[ext] ?? "";
}

function pickRecorderMimeType(): string {
  if (typeof MediaRecorder === "undefined") return "audio/webm";
  const candidates = [
    "audio/webm;codecs=opus",
    "audio/webm",
    "audio/mp4",
    "audio/ogg",
  ];
  return (
    candidates.find((mime) => MediaRecorder.isTypeSupported(mime)) ??
    "audio/webm"
  );
}

function extensionForMime(mime: string): string {
  if (mime.includes("mp4") || mime.includes("m4a")) return "m4a";
  if (mime.includes("ogg")) return "ogg";
  if (mime.includes("mpeg")) return "mp3";
  return "webm";
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function StudentMediaSubmissionForm({
  assignmentId,
}: {
  assignmentId: string;
}) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);

  const [mode, setMode] = useState<"FILE" | "VOICE">("FILE");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [voiceBlob, setVoiceBlob] = useState<Blob | null>(null);
  const [voiceMime, setVoiceMime] = useState<string>("audio/webm");
  const [isRecording, setIsRecording] = useState(false);
  const [notes, setNotes] = useState("");
  const [isPending, startTransition] = useTransition();

  const filePreviewUrl = useMemo(() => {
    if (!selectedFile || !selectedFile.type.startsWith("image/")) return null;
    return URL.createObjectURL(selectedFile);
  }, [selectedFile]);

  const voicePreviewUrl = useMemo(() => {
    if (!voiceBlob) return null;
    return URL.createObjectURL(voiceBlob);
  }, [voiceBlob]);

  useEffect(() => {
    return () => {
      if (filePreviewUrl) URL.revokeObjectURL(filePreviewUrl);
    };
  }, [filePreviewUrl]);

  useEffect(() => {
    return () => {
      if (voicePreviewUrl) URL.revokeObjectURL(voicePreviewUrl);
    };
  }, [voicePreviewUrl]);

  async function startRecording() {
    if (
      typeof navigator === "undefined" ||
      !navigator.mediaDevices?.getUserMedia
    ) {
      toast.error("Voice recording is not supported in this browser.");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType = pickRecorderMimeType();
      const recorder = new MediaRecorder(stream, { mimeType });
      chunksRef.current = [];

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunksRef.current.push(event.data);
      };

      recorder.onstop = () => {
        const cleanMime = mimeType.split(";")[0] || "audio/webm";
        const blob = new Blob(chunksRef.current, { type: cleanMime });
        setVoiceMime(cleanMime);
        setVoiceBlob(blob);
        stream.getTracks().forEach((track) => track.stop());
      };

      recorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
    } catch {
      toast.error("Microphone permission was denied or unavailable.");
    }
  }

  function stopRecording() {
    recorderRef.current?.stop();
    recorderRef.current = null;
    setIsRecording(false);
  }

  function clearFile() {
    setSelectedFile(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  function clearVoice() {
    setVoiceBlob(null);
    chunksRef.current = [];
  }

  function handleUpload() {
    const payload =
      mode === "FILE"
        ? selectedFile
          ? (() => {
              const resolvedMime = resolveFileMimeType(selectedFile);
              if (!resolvedMime) {
                toast.error(
                  "Unsupported file type. Use PDF, PNG, JPEG, WebP, or DOCX.",
                );
                return null;
              }
              return {
                blob: selectedFile as Blob,
                fileName: selectedFile.name,
                mimeType: resolvedMime,
                sizeBytes: selectedFile.size,
              };
            })()
          : null
        : voiceBlob
          ? {
              blob: voiceBlob,
              fileName: `recitation-${Date.now()}.${extensionForMime(voiceMime)}`,
              mimeType: voiceMime,
              sizeBytes: voiceBlob.size,
            }
          : null;

    if (!payload) {
      if (mode === "FILE" && !selectedFile) {
        toast.error("Choose a PDF, image, or DOCX file first.");
      } else if (mode === "VOICE" && !voiceBlob) {
        toast.error("Record and review a voice note before submitting.");
      }
      return;
    }

    startTransition(async () => {
      try {
        const presignRes = await fetch("/api/submissions/upload-url", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            assignmentId,
            type: mode,
            fileName: payload.fileName,
            mimeType: payload.mimeType,
            sizeBytes: payload.sizeBytes,
          }),
        });

        const presignData = (await presignRes.json()) as {
          uploadUrl?: string;
          storagePath?: string;
          error?: string;
        };

        if (
          !presignRes.ok ||
          !presignData.uploadUrl ||
          !presignData.storagePath
        ) {
          toast.error(presignData.error ?? "Could not prepare upload URL.");
          return;
        }

        const putRes = await fetch(presignData.uploadUrl, {
          method: "PUT",
          headers: { "Content-Type": payload.mimeType },
          body: payload.blob,
        });

        if (!putRes.ok) {
          toast.error("Direct upload to storage failed. Check CORS & size.");
          return;
        }

        const result = await finalizeMediaSubmissionAction({
          assignmentId,
          type: mode,
          storagePath: presignData.storagePath,
          notes,
        });

        if (result.status === "error") {
          toast.error(result.message ?? "Could not finalize submission.");
          return;
        }

        toast.success(result.message ?? "Submission uploaded.");
        clearFile();
        clearVoice();
        setNotes("");
        router.refresh();
      } catch {
        toast.error("Network error while uploading submission.");
      }
    });
  }

  return (
    <div className="space-y-3 rounded-xl border border-border/70 bg-muted/20 p-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-semibold text-foreground">
          File or voice submission
        </span>
        <div className="inline-flex rounded-lg border border-border bg-background p-0.5 text-xs">
          <button
            type="button"
            onClick={() => setMode("FILE")}
            className={`rounded-md px-2.5 py-1 font-medium ${
              mode === "FILE"
                ? "bg-brand text-white"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            File
          </button>
          <button
            type="button"
            onClick={() => setMode("VOICE")}
            className={`rounded-md px-2.5 py-1 font-medium ${
              mode === "VOICE"
                ? "bg-brand text-white"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Voice note
          </button>
        </div>
      </div>

      {mode === "FILE" ? (
        <div className="space-y-2">
          <input
            ref={fileInputRef}
            type="file"
            accept={ACCEPT_FILES}
            onChange={(e) => setSelectedFile(e.target.files?.[0] ?? null)}
            className="block w-full text-xs text-muted-foreground file:mr-3 file:rounded-lg file:border file:border-border file:bg-background file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-foreground"
          />

          {selectedFile ? (
            <div className="space-y-2 rounded-lg border border-border/70 bg-background p-2.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
                  <FileCheck2
                    className="size-3.5 text-brand"
                    aria-hidden="true"
                  />
                  {selectedFile.name} ({formatBytes(selectedFile.size)})
                </span>
                <button
                  type="button"
                  onClick={clearFile}
                  className="inline-flex items-center gap-1 text-[11px] text-destructive hover:underline"
                >
                  <Trash2 className="size-3" aria-hidden="true" />
                  Remove
                </button>
              </div>
              {filePreviewUrl ? (
                <img
                  src={filePreviewUrl}
                  alt="Selected submission preview"
                  className="max-h-40 rounded-md object-contain"
                />
              ) : null}
            </div>
          ) : null}
        </div>
      ) : (
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            {!isRecording ? (
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={startRecording}
                className="gap-1.5 text-xs"
              >
                <Mic className="size-3.5 text-brand" aria-hidden="true" />
                Start recording
              </Button>
            ) : (
              <Button
                type="button"
                size="sm"
                variant="destructive"
                onClick={stopRecording}
                className="gap-1.5 text-xs"
              >
                <Square className="size-3.5" aria-hidden="true" />
                Stop recording
              </Button>
            )}

            {voiceBlob ? (
              <>
                <span className="text-xs text-muted-foreground">
                  Preview ready ({formatBytes(voiceBlob.size)})
                </span>
                <button
                  type="button"
                  onClick={clearVoice}
                  className="inline-flex items-center gap-1 text-xs text-destructive hover:underline"
                >
                  <Trash2 className="size-3.5" aria-hidden="true" />
                  Discard
                </button>
              </>
            ) : null}
          </div>

          {voicePreviewUrl ? (
            <audio
              controls
              src={voicePreviewUrl}
              className="h-9 w-full max-w-md"
            />
          ) : null}
        </div>
      )}

      <input
        type="text"
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        disabled={isPending}
        placeholder="Optional note for your tutor (e.g. Surah Al-Mulk verses 1-10)"
        className="h-9 w-full rounded-lg border border-input bg-background px-2.5 text-xs text-foreground disabled:opacity-60"
      />

      <Button
        type="button"
        size="sm"
        disabled={isPending || isRecording}
        onClick={handleUpload}
        className="gap-1.5 text-xs"
      >
        <FileUp className="size-3.5" aria-hidden="true" />
        {isPending
          ? "Uploading…"
          : `Upload ${mode === "FILE" ? "file" : "voice note"}`}
      </Button>
    </div>
  );
}
