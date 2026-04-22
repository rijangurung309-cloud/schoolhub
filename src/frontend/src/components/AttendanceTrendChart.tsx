import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

interface TrendPoint {
  label: string;
  attendancePercent: number;
}

interface AttendanceTrendChartProps {
  data: TrendPoint[];
  loading?: boolean;
  color?: string;
}

function CustomTooltip({
  active,
  payload,
  label,
}: { active?: boolean; payload?: Array<{ value: number }>; label?: string }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-card border border-border rounded-lg shadow-lg px-4 py-3">
      <p className="text-muted-foreground text-xs mb-0.5">{label}</p>
      <p className="font-semibold text-foreground text-sm">
        {payload[0].value.toFixed(1)}% attendance
      </p>
    </div>
  );
}

// Mock last-7-class trend data used as fallback
const MOCK_TREND: TrendPoint[] = [
  { label: "Class 1", attendancePercent: 88 },
  { label: "Class 2", attendancePercent: 85 },
  { label: "Class 3", attendancePercent: 91 },
  { label: "Class 4", attendancePercent: 78 },
  { label: "Class 5", attendancePercent: 83 },
  { label: "Class 6", attendancePercent: 90 },
  { label: "Class 7", attendancePercent: 87 },
];

export function AttendanceTrendChart({
  data,
  loading = false,
  color,
}: AttendanceTrendChartProps) {
  const chartData = data.length >= 2 ? data : MOCK_TREND;
  const lineColor = color ?? "oklch(0.65 0.14 187)";

  if (loading) {
    return <div className="h-64 animate-pulse bg-muted/40 rounded-lg" />;
  }

  return (
    <ResponsiveContainer width="100%" height={260}>
      <LineChart
        data={chartData}
        margin={{ top: 4, right: 8, left: -12, bottom: 0 }}
      >
        <CartesianGrid
          strokeDasharray="3 3"
          stroke="oklch(0.92 0.01 0)"
          vertical={false}
        />
        <XAxis
          dataKey="label"
          tick={{ fontSize: 11, fill: "oklch(0.45 0.01 0)" }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          domain={[60, 100]}
          tick={{ fontSize: 11, fill: "oklch(0.45 0.01 0)" }}
          axisLine={false}
          tickLine={false}
          tickFormatter={(v) => `${v}%`}
        />
        <Tooltip content={<CustomTooltip />} />
        <Line
          type="monotone"
          dataKey="attendancePercent"
          stroke={lineColor}
          strokeWidth={2.5}
          dot={{ fill: lineColor, r: 4, strokeWidth: 0 }}
          activeDot={{ r: 6, strokeWidth: 0 }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}

export type { TrendPoint };
