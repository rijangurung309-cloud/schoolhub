import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

interface ClassData {
  className: string;
  averageMarks: number;
  studentCount: number;
}

interface ClassPerformanceChartProps {
  data: ClassData[];
  loading?: boolean;
}

const COLORS = [
  "oklch(0.52 0.16 259)",
  "oklch(0.7 0.15 269)",
  "oklch(0.65 0.14 187)",
  "oklch(0.6 0.12 180)",
  "oklch(0.68 0.19 57)",
  "oklch(0.58 0.18 259)",
];

function CustomTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{ value: number; payload: ClassData }>;
  label?: string;
}) {
  if (!active || !payload?.length) return null;
  const d = payload[0];
  return (
    <div className="bg-card border border-border rounded-lg shadow-lg px-4 py-3 space-y-1">
      <p className="font-medium text-foreground text-sm">{label}</p>
      <p className="text-primary text-sm font-semibold">
        {d.value.toFixed(1)}% avg marks
      </p>
      <p className="text-muted-foreground text-xs">
        {d.payload.studentCount} students
      </p>
    </div>
  );
}

export function ClassPerformanceChart({
  data,
  loading = false,
}: ClassPerformanceChartProps) {
  if (loading) {
    return <div className="h-64 animate-pulse bg-muted/40 rounded-lg" />;
  }

  if (!data.length) {
    return (
      <div className="h-64 flex items-center justify-center text-muted-foreground text-sm">
        No class data available
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart
        data={data}
        margin={{ top: 4, right: 8, left: -12, bottom: 0 }}
        barSize={36}
      >
        <CartesianGrid
          strokeDasharray="3 3"
          stroke="oklch(0.92 0.01 0)"
          vertical={false}
        />
        <XAxis
          dataKey="className"
          tick={{ fontSize: 12, fill: "oklch(0.45 0.01 0)" }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          domain={[0, 100]}
          tick={{ fontSize: 12, fill: "oklch(0.45 0.01 0)" }}
          axisLine={false}
          tickLine={false}
          tickFormatter={(v) => `${v}%`}
        />
        <Tooltip
          content={<CustomTooltip />}
          cursor={{ fill: "oklch(0.52 0.16 259 / 0.08)" }}
        />
        <Bar dataKey="averageMarks" radius={[6, 6, 0, 0]}>
          {data.map((item, index) => (
            <Cell
              key={`cell-${item.className}`}
              fill={COLORS[index % COLORS.length]}
            />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

export type { ClassData };
