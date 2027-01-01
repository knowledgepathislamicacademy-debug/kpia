"use client";

import * as React from "react";
import { Turnstile, type TurnstileInstance } from "@marsidev/react-turnstile";

export interface TurnstileWidgetHandle {
  reset: () => void;
  getResponse: () => string | undefined;
}

interface TurnstileWidgetProps {
  action?: string;
  onSuccess: (token: string) => void;
  onExpire: () => void;
  onError: () => void;
}

export const TurnstileWidget = React.forwardRef<
  TurnstileWidgetHandle,
  TurnstileWidgetProps
>(function TurnstileWidget(
  { action = "contact", onSuccess, onExpire, onError },
  ref,
) {
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
  const turnstileRef = React.useRef<TurnstileInstance | undefined>(undefined);

  React.useImperativeHandle(ref, () => ({
    reset: () => {
      turnstileRef.current?.reset();
    },
    getResponse: () => turnstileRef.current?.getResponse(),
  }));

  if (!siteKey) {
    return (
      <p className="text-sm text-destructive" role="alert">
        Security verification is currently unavailable. Please contact us
        directly.
      </p>
    );
  }

  return (
    <div className="min-h-[65px]">
      <Turnstile
        ref={turnstileRef}
        siteKey={siteKey}
        options={{
          action,
          theme: "light",
          size: "flexible",
          retry: "auto",
        }}
        onSuccess={onSuccess}
        onExpire={onExpire}
        onError={onError}
      />
    </div>
  );
});
