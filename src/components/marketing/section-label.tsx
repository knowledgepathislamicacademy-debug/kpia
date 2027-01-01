import { cn } from "@/lib/utils";

interface SectionLabelProps {
  children: React.ReactNode;
  className?: string;
}

export function SectionLabel({ children, className }: SectionLabelProps) {
  return (
    <div
      className={cn(
        "inline-flex items-center gap-2 text-xs font-bold tracking-[0.16em] text-gold uppercase",
        className
      )}
    >
      <span aria-hidden="true" className="h-3.5 w-0.5 bg-gold" />
      <span>{children}</span>
      <span aria-hidden="true" className="h-3.5 w-0.5 bg-gold" />
    </div>
  );
}