interface ProgressBarProps {
  value: number; // 0-100
  className?: string;
  size?: "sm" | "md" | "lg";
  showLabel?: boolean;
}

const sizeStyles = {
  sm: "h-1.5",
  md: "h-2.5",
  lg: "h-4",
};

export function ProgressBar({
  value,
  className = "",
  size = "md",
  showLabel = false,
}: ProgressBarProps) {
  const clamped = Math.min(100, Math.max(0, value));

  const barGradient =
    clamped >= 100
      ? "bg-gradient-to-r from-success to-accent"
      : clamped >= 80
      ? "bg-gradient-to-r from-primary to-accent"
      : "bg-primary";

  const glowClass = clamped >= 80 ? "shadow-[0_0_8px_rgba(230,126,34,0.3)]" : "";
  const celebrateClass = clamped >= 100 ? "animate-celebrate" : "";

  return (
    <div className={`w-full ${className}`}>
      {showLabel && (
        <div className="flex justify-between mb-1 text-sm">
          <span className="text-muted-foreground">Progress</span>
          <span className="font-medium">{Math.round(clamped)}%</span>
        </div>
      )}
      <div
        className={`w-full bg-secondary rounded-full overflow-hidden ${sizeStyles[size]} ${celebrateClass}`}
      >
        <div
          className={`h-full rounded-full animate-progress-fill transition-all duration-700 ease-out ${barGradient} ${glowClass}`}
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  );
}
