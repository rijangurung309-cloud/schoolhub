import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";
import { TrendingDown, TrendingUp } from "lucide-react";

interface StatsCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend?: { value: number; label: string };
  colorVariant?: "primary" | "accent" | "teal" | "purple";
  loading?: boolean;
}

const variantStyles: Record<
  NonNullable<StatsCardProps["colorVariant"]>,
  { icon: string; bg: string }
> = {
  primary: {
    icon: "text-primary bg-primary/10",
    bg: "border-primary/20",
  },
  accent: {
    icon: "text-accent-foreground bg-accent/20",
    bg: "border-accent/20",
  },
  teal: {
    icon: "text-primary bg-primary/10",
    bg: "border-primary/20",
  },
  purple: {
    icon: "text-secondary bg-secondary/10",
    bg: "border-secondary/20",
  },
};

export function StatsCard({
  title,
  value,
  icon: Icon,
  trend,
  colorVariant = "primary",
  loading = false,
}: StatsCardProps) {
  const styles = variantStyles[colorVariant];

  if (loading) {
    return (
      <div className="rounded-xl border border-border bg-card p-5 space-y-3 animate-pulse">
        <div className="flex items-center justify-between">
          <div className="h-4 w-28 bg-muted rounded" />
          <div className="h-9 w-9 bg-muted rounded-lg" />
        </div>
        <div className="h-8 w-20 bg-muted rounded" />
        <div className="h-3 w-24 bg-muted rounded" />
      </div>
    );
  }

  return (
    <div
      className={cn(
        "rounded-xl border bg-card p-5 space-y-3 transition-smooth hover:shadow-md",
        styles.bg,
      )}
    >
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-muted-foreground">{title}</p>
        <div className={cn("rounded-lg p-2", styles.icon)}>
          <Icon className="h-5 w-5" />
        </div>
      </div>

      <p className="text-3xl font-display font-bold text-foreground">{value}</p>

      {trend && (
        <div className="flex items-center gap-1.5">
          {trend.value >= 0 ? (
            <TrendingUp className="h-3.5 w-3.5 text-primary" />
          ) : (
            <TrendingDown className="h-3.5 w-3.5 text-destructive" />
          )}
          <span
            className={cn(
              "text-xs font-medium",
              trend.value >= 0 ? "text-primary" : "text-destructive",
            )}
          >
            {trend.value >= 0 ? "+" : ""}
            {trend.value}%
          </span>
          <span className="text-xs text-muted-foreground">{trend.label}</span>
        </div>
      )}
    </div>
  );
}
