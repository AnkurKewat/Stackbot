import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";

type Variant = "primary" | "secondary" | "ghost";

const VARIANT_CLS: Record<Variant, string> = {
  primary:
    "bg-ink text-canvas border border-ink hover:opacity-90",
  secondary:
    "bg-surface text-ink border border-line hover:border-line-strong",
  ghost:
    "bg-transparent text-muted border border-transparent hover:text-ink",
};

const BASE_CLS =
  "inline-flex min-h-[44px] items-center justify-center gap-2 rounded-control px-4 py-2 text-sm font-medium transition-colors duration-150 active:translate-y-px disabled:cursor-not-allowed disabled:opacity-50";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  children: ReactNode;
};

export function Button({ variant = "primary", className = "", children, ...props }: ButtonProps) {
  return (
    <button className={`${BASE_CLS} ${VARIANT_CLS[variant]} ${className}`} {...props}>
      {children}
    </button>
  );
}

type LinkButtonProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  variant?: Variant;
  children: ReactNode;
};

export function LinkButton({ variant = "primary", className = "", children, ...props }: LinkButtonProps) {
  return (
    <a className={`${BASE_CLS} ${VARIANT_CLS[variant]} ${className}`} {...props}>
      {children}
    </a>
  );
}
