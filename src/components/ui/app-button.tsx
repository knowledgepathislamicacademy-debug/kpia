import * as React from "react";
import Link, { type LinkProps } from "next/link";
import { Loader2 } from "lucide-react";

import { cn } from "@/lib/utils";

export type AppButtonVariant =
  | "primary"
  | "gold"
  | "secondary"
  | "outline"
  | "ghost"
  | "destructive";

export type AppButtonSize = "sm" | "md" | "lg" | "icon";

const baseStyles =
  "inline-flex items-center justify-center gap-2 rounded-lg font-semibold whitespace-nowrap transition-all duration-150 select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 active:scale-[0.99] cursor-pointer";

const variantStyles: Record<AppButtonVariant, string> = {
  primary:
    "bg-brand text-brand-foreground shadow-xs hover:bg-brand/90",
  gold:
    "bg-gold text-gold-foreground shadow-xs hover:bg-gold/90",
  secondary:
    "bg-secondary text-secondary-foreground hover:bg-secondary/80",
  outline:
    "border border-border bg-card text-foreground hover:border-brand/40 hover:bg-secondary/60",
  ghost:
    "bg-transparent text-foreground hover:bg-secondary/70 hover:text-brand",
  destructive:
    "bg-destructive text-white shadow-xs hover:bg-destructive/90",
};

const sizeStyles: Record<AppButtonSize, string> = {
  sm: "h-9 px-3.5 text-xs",
  md: "h-10 px-5 text-sm",
  lg: "h-12 px-6 text-sm sm:text-base",
  icon: "h-10 w-10 p-0",
};

export function getAppButtonClasses({
  variant = "primary",
  size = "md",
  fullWidth = false,
  className,
}: {
  variant?: AppButtonVariant;
  size?: AppButtonSize;
  fullWidth?: boolean;
  className?: string;
}) {
  return cn(
    baseStyles,
    variantStyles[variant],
    sizeStyles[size],
    fullWidth && "w-full",
    className
  );
}

interface SharedProps {
  variant?: AppButtonVariant;
  size?: AppButtonSize;
  fullWidth?: boolean;
  className?: string;
  children: React.ReactNode;
}

export interface AppButtonProps
  extends SharedProps,
    Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  isLoading?: boolean;
  loadingText?: string;
}

export const AppButton = React.forwardRef<HTMLButtonElement, AppButtonProps>(
  (
    {
      variant = "primary",
      size = "md",
      fullWidth = false,
      isLoading = false,
      loadingText,
      disabled,
      className,
      children,
      type = "button",
      ...props
    },
    ref
  ) => {
    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled || isLoading}
        aria-busy={isLoading || undefined}
        className={getAppButtonClasses({ variant, size, fullWidth, className })}
        {...props}
      >
        {isLoading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
        <span>{isLoading && loadingText ? loadingText : children}</span>
      </button>
    );
  }
);
AppButton.displayName = "AppButton";

export interface AppLinkButtonProps
  extends SharedProps,
    Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "href" | "children">,
    Pick<LinkProps, "href" | "replace" | "scroll" | "prefetch"> {}

export function AppLinkButton({
  href,
  variant = "primary",
  size = "md",
  fullWidth = false,
  className,
  children,
  ...props
}: AppLinkButtonProps) {
  return (
    <Link
      href={href}
      className={getAppButtonClasses({ variant, size, fullWidth, className })}
      {...props}
    >
      {children}
    </Link>
  );
}