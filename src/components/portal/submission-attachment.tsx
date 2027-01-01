import { Download } from "lucide-react";

export function SubmissionAttachment({
  submissionId,
  type,
  storagePath,
}: {
  submissionId: string;
  type: string;
  storagePath: string | null;
}) {
  if (!storagePath) return null;

  const downloadUrl = `/api/submissions/${submissionId}/download`;

  if (type === "VOICE") {
    return (
      <audio
        controls
        preload="none"
        src={downloadUrl}
        className="mt-2.5 h-9 w-full max-w-md"
      />
    );
  }

  return (
    <a
      href={downloadUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="mt-2.5 inline-flex items-center gap-1.5 rounded-lg bg-brand/10 px-3 py-1.5 text-[11px] font-semibold text-brand hover:bg-brand/15"
    >
      <Download className="size-3.5" aria-hidden="true" />
      Download attachment
    </a>
  );
}
