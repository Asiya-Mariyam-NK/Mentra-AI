import { HTMLAttributes } from "react";

type BadgeVariant = "default" | "success" | "warning" | "destructive" | "outline";

const variantStyles: Record<BadgeVariant, string> = {
  default: "bg-primary/10 text-primary border border-primary/20",
  success: "bg-green-100 text-green-800 border border-green-200 dark:bg-green-900/30 dark:text-green-400 dark:border-green-800",
  warning: "bg-yellow-100 text-yellow-800 border border-yellow-200 dark:bg-yellow-900/30 dark:text-yellow-400 dark:border-yellow-800",
  destructive: "bg-red-100 text-red-800 border border-red-200 dark:bg-red-900/30 dark:text-red-400 dark:border-red-800",
  outline: "border border-border text-foreground",
};

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

export function Badge({ className = "", variant = "default", ...props }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-lg px-3 py-1 text-xs font-semibold uppercase tracking-wide
        ${variantStyles[variant]} ${className}`}
      {...props}
    />
  );
}
