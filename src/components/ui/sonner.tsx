"use client";

import { AlertCircle, CheckCircle2, Info, Loader2 } from "lucide-react";
import { Toaster as SonnerToaster, type ToasterProps } from "sonner";

export function Toaster(props: ToasterProps) {
  return (
    <SonnerToaster
      position="bottom-right"
      richColors={false}
      closeButton
      duration={4500}
      icons={{
        success: <CheckCircle2 className="size-4 text-brand" aria-hidden="true" />,
        error: <AlertCircle className="size-4 text-destructive" aria-hidden="true" />,
        info: <Info className="size-4 text-gold" aria-hidden="true" />,
        loading: <Loader2 className="size-4 animate-spin text-brand" aria-hidden="true" />,
      }}
      toastOptions={{
        classNames: {
          toast:
            "group flex w-full items-start gap-3 rounded-2xl border border-border bg-card p-4 text-card-foreground shadow-xl font-sans",
          title: "text-sm font-semibold text-foreground",
          description: "text-xs text-muted-foreground mt-0.5",
          closeButton:
            "rounded-lg border border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground",
          actionButton:
            "rounded-lg bg-brand px-3 py-1.5 text-xs font-semibold text-brand-foreground hover:bg-brand/90",
          cancelButton:
            "rounded-lg bg-muted px-3 py-1.5 text-xs font-semibold text-muted-foreground hover:bg-muted/80",
        },
      }}
      {...props}
    />
  );
}
