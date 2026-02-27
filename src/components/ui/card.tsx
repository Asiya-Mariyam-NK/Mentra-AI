import { HTMLAttributes } from "react";

type CardVariant = "default" | "bordered" | "elevated" | "stat" | "action" | "highlight";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant;
}

const variants: Record<CardVariant, string> = {
  default: "bg-background border border-border",
  bordered: "bg-background border-2 border-primary/20",
  elevated: "bg-background shadow-lg border border-border",
  stat: "bg-gradient-to-br from-background to-secondary border border-border",
  action: "bg-background border-2 border-dashed border-border hover:border-primary/40 cursor-pointer",
  highlight: "bg-gradient-to-br from-primary/5 via-accent/5 to-background border border-primary/20",
};

export function Card({
  className = "",
  variant = "default",
  ...props
}: CardProps) {
  return (
    <div
      className={`rounded-2xl p-6 transition-all duration-200 ${variants[variant]} ${className}`}
      {...props}
    />
  );
}

export function CardHeader({ className = "", ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={`mb-4 ${className}`} {...props} />;
}

export function CardTitle({ className = "", ...props }: HTMLAttributes<HTMLHeadingElement>) {
  return <h3 className={`text-lg font-semibold ${className}`} {...props} />;
}

export function CardDescription({ className = "", ...props }: HTMLAttributes<HTMLParagraphElement>) {
  return <p className={`text-sm text-muted-foreground ${className}`} {...props} />;
}

export function CardContent({ className = "", ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={className} {...props} />;
}
