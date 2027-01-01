import { cn } from "@/lib/utils";

function getInitials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return `${parts[0]![0] ?? ""}${parts[parts.length - 1]![0] ?? ""}`.toUpperCase();
}

const SIZE_CLASSES = {
  sm: "size-8 text-xs",
  md: "size-10 text-sm",
  lg: "size-14 text-base",
  xl: "size-20 text-xl",
} as const;

export function UserAvatar({
  profileId,
  fullName,
  avatarPath,
  size = "md",
  className,
}: {
  profileId: string;
  fullName: string;
  avatarPath?: string | null;
  size?: keyof typeof SIZE_CLASSES;
  className?: string;
}) {
  const src = avatarPath
    ? `/api/avatars/${profileId}?v=${encodeURIComponent(avatarPath)}`
    : null;

  return (
    <span
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-brand/10 font-bold text-brand ring-1 ring-border/70",
        SIZE_CLASSES[size],
        className,
      )}
    >
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={fullName}
          className="size-full object-cover"
          loading="lazy"
        />
      ) : (
        <span aria-hidden="true">{getInitials(fullName)}</span>
      )}
    </span>
  );
}
