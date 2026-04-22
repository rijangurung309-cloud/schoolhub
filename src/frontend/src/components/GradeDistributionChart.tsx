import {
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";

interface GradeCount {
  grade: string;
  count: number;
}

interface GradeDistributionChartProps {
  data: GradeCount[];
  loading?: boolean;
}

const GRADE_COLORS: Record<string, string> = {
  A: "oklch(0.65 0.17 155)",
  B: "oklch(0.52 0.16 259)",
  C: "oklch(0.68 0.19 57)",
  D: "oklch(0.72 0.17 35)",
  F: "oklch(0.55 0.22 25)",
};

function CustomTooltip({
  active,
  payload,
}: { active?: boolean; payload?: Array<{ name: string; value: number }> }) {
  if (!active || !payload?.length) return null;
  const d = payload[0];
  return (
    <div className="bg-card border border-border rounded-lg shadow-lg px-4 py-3">
      <p className="font-semibold text-foreground text-sm">Grade {d.name}</p>
      <p className="text-muted-foreground text-xs">
        {d.value} student{d.value !== 1 ? "s" : ""}
      </p>
    </div>
  );
}

function CustomLegend({
  payload,
}: { payload?: Array<{ value: string; color: string }> }) {
  if (!payload) return null;
  return (
    <div className="flex flex-wrap justify-center gap-3 mt-2">
      {payload.map((entry) => (
        <div key={entry.value} className="flex items-center gap-1.5">
          <span
            className="inline-block h-2.5 w-2.5 rounded-full"
            style={{ backgroundColor: entry.color }}
          />
          <span className="text-xs text-muted-foreground font-medium">
            Grade {entry.value}
          </span>
        </div>
      ))}
    </div>
  );
}

export function GradeDistributionChart({
  data,
  loading = false,
}: GradeDistributionChartProps) {
  if (loading) {
    return <div className="h-64 animate-pulse bg-muted/40 rounded-lg" />;
  }

  const filtered = data.filter((d) => d.count > 0);

  if (!filtered.length) {
    return (
      <div className="h-64 flex items-center justify-center text-muted-foreground text-sm">
        No grade data available
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={260}>
      <PieChart>
        <Pie
          data={filtered}
          dataKey="count"
          nameKey="grade"
          cx="50%"
          cy="45%"
          outerRadius={88}
          innerRadius={44}
          paddingAngle={3}
          stroke="none"
        >
          {filtered.map((entry) => (
            <Cell
              key={entry.grade}
              fill={GRADE_COLORS[entry.grade] ?? "oklch(0.6 0.1 259)"}
            />
          ))}
        </Pie>
        <Tooltip content={<CustomTooltip />} />
        <Legend content={<CustomLegend />} />
      </PieChart>
    </ResponsiveContainer>
  );
}

export type { GradeCount };
