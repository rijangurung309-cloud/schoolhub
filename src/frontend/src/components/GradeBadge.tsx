import type { Grade } from "../types";

interface GradeBadgeProps {
  grade: Grade | string;
  className?: string;
}

const gradeStyles: Record<string, string> = {
  A: "bg-primary/15 text-primary",
  B: "bg-secondary/20 text-secondary-foreground",
  C: "bg-accent/30 text-accent-foreground",
  D: "bg-accent/50 text-accent-foreground",
  F: "bg-destructive/15 text-destructive",
};

export function GradeBadge({ grade, className = "" }: GradeBadgeProps) {
  const key = String(grade).toUpperCase();
  const style = gradeStyles[key] ?? "bg-muted text-muted-foreground";

  return (
    <span
      className={`inline-flex items-center justify-center w-8 h-8 rounded-full text-sm font-bold font-display ${style} ${className}`}
    >
      {key}
    </span>
  );
}
