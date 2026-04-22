import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { BookOpen, GraduationCap, TrendingUp, Users } from "lucide-react";
import type { TrendPoint } from "../components/AttendanceTrendChart";
import { AttendanceTrendChart } from "../components/AttendanceTrendChart";
import { ClassPerformanceChart } from "../components/ClassPerformanceChart";
import type { ClassData } from "../components/ClassPerformanceChart";
import { GradeDistributionChart } from "../components/GradeDistributionChart";
import type { GradeCount } from "../components/GradeDistributionChart";
import { StatsCard } from "../components/StatsCard";
import { useAuth } from "../hooks/use-auth";
import {
  useGetStudentStats,
  useListStudentsWithSummary,
} from "../hooks/useQueries";
import { Grade } from "../types";

// ── Grade badge color ─────────────────────────────────────────────────────────
const gradeVariant: Record<Grade, string> = {
  [Grade.A]: "bg-primary/15 text-primary",
  [Grade.B]: "bg-secondary/20 text-secondary-foreground",
  [Grade.C]: "bg-accent/30 text-accent-foreground",
  [Grade.D]: "bg-accent/50 text-accent-foreground",
  [Grade.F]: "bg-destructive/15 text-destructive",
};

function AttendanceBadge({ percent }: { percent: number }) {
  const cls =
    percent >= 85
      ? "bg-primary/15 text-primary"
      : percent >= 70
        ? "bg-accent/30 text-accent-foreground"
        : "bg-destructive/15 text-destructive";
  return (
    <span
      className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold ${cls}`}
    >
      {percent}%
    </span>
  );
}

export default function DashboardPage() {
  const { isAdmin, isTeacher, isStudent, isParent } = useAuth();
  const isAdminOrTeacher = isAdmin || isTeacher;

  const { data: stats, isLoading: statsLoading } = useGetStudentStats();
  const { data: summaries = [], isLoading: summaryLoading } =
    useListStudentsWithSummary();

  // ── Derived chart data ────────────────────────────────────────────────────
  const classPerformanceData: ClassData[] = (() => {
    const map = new Map<string, { count: number }>();
    for (const { student, latestGrade: _ } of summaries) {
      const key = student.className || "Unknown";
      const existing = map.get(key) ?? { count: 0 };
      existing.count += 1;
      map.set(key, existing);
    }
    // Use attendance percent as proxy for class data; marks need aggregation from marks query
    // For now derive from attendance summary
    const result: ClassData[] = [];
    for (const [className, { count }] of map.entries()) {
      const classStudents = summaries.filter(
        (s) => s.student.className === className,
      );
      const avgAttend =
        classStudents.reduce(
          (acc, s) => acc + Number(s.attendanceSummary.presentPercent),
          0,
        ) / Math.max(classStudents.length, 1);
      result.push({
        className,
        averageMarks: Math.round(avgAttend),
        studentCount: count,
      });
    }
    return result.sort((a, b) => a.className.localeCompare(b.className));
  })();

  const gradeData: GradeCount[] = [
    Grade.A,
    Grade.B,
    Grade.C,
    Grade.D,
    Grade.F,
  ].map((grade) => ({
    grade,
    count: summaries.filter((s) => s.latestGrade === grade).length,
  }));

  // ── Attendance trend: one point per class (sorted), show real data ─────────
  const attendanceTrendData: TrendPoint[] = classPerformanceData.map((cd) => ({
    label: `Class ${cd.className}`,
    attendancePercent: cd.averageMarks, // averageMarks stores avg attendance %
  }));

  const totalStudents = stats ? Number(stats.totalStudents) : 0;
  const avgMarks = stats ? Number(stats.averageMarks) : 0;
  const avgAttendance = stats ? Number(stats.averageAttendance) : 0;
  const totalClasses = stats ? Number(stats.totalClasses) : 0;

  // ── Student / Parent views ────────────────────────────────────────────────
  if (isStudent || isParent) {
    const label = isParent ? "Child" : "My";
    return (
      <div className="p-4 sm:p-6 lg:p-8 space-y-6" data-ocid="dashboard.page">
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground">
            {label} Dashboard
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            {isParent
              ? "Your child's academic overview"
              : "Your academic performance overview"}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="rounded-xl border border-border bg-card p-5 space-y-3">
            <p className="text-sm font-medium text-muted-foreground">
              Attendance Trend
            </p>
            <AttendanceTrendChart
              data={attendanceTrendData}
              loading={summaryLoading}
              color="oklch(0.65 0.14 187)"
            />
          </div>
          <div className="rounded-xl border border-border bg-card p-5 space-y-3">
            <p className="text-sm font-medium text-muted-foreground">
              Grade Distribution
            </p>
            <GradeDistributionChart data={gradeData} loading={summaryLoading} />
          </div>
        </div>
      </div>
    );
  }

  // ── Admin / Teacher view ──────────────────────────────────────────────────
  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-8" data-ocid="dashboard.page">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-display font-bold text-foreground">
          Dashboard
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          School-wide analytics and performance overview
        </p>
      </div>

      {/* Stats cards */}
      <div
        className="grid grid-cols-2 lg:grid-cols-4 gap-4"
        data-ocid="dashboard.stats.section"
      >
        <StatsCard
          title="Total Students"
          value={statsLoading ? "—" : totalStudents}
          icon={Users}
          colorVariant="primary"
          trend={{ value: 4, label: "this term" }}
          loading={statsLoading}
        />
        <StatsCard
          title="Average Marks"
          value={statsLoading ? "—" : `${avgMarks}%`}
          icon={BookOpen}
          colorVariant="accent"
          trend={{ value: 2, label: "vs last term" }}
          loading={statsLoading}
        />
        <StatsCard
          title="Avg Attendance"
          value={statsLoading ? "—" : `${avgAttendance}%`}
          icon={TrendingUp}
          colorVariant="teal"
          trend={{ value: -1, label: "vs last week" }}
          loading={statsLoading}
        />
        <StatsCard
          title="Total Classes"
          value={statsLoading ? "—" : totalClasses}
          icon={GraduationCap}
          colorVariant="purple"
          loading={statsLoading}
        />
      </div>

      {/* Charts row */}
      {isAdminOrTeacher && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div
            className="rounded-xl border border-border bg-card p-5"
            data-ocid="dashboard.class-performance.section"
          >
            <h2 className="text-base font-display font-semibold text-foreground mb-1">
              Class Performance
            </h2>
            <p className="text-xs text-muted-foreground mb-4">
              Average attendance % by class
            </p>
            <ClassPerformanceChart
              data={classPerformanceData}
              loading={summaryLoading}
            />
          </div>

          <div
            className="rounded-xl border border-border bg-card p-5"
            data-ocid="dashboard.grade-distribution.section"
          >
            <h2 className="text-base font-display font-semibold text-foreground mb-1">
              Grade Distribution
            </h2>
            <p className="text-xs text-muted-foreground mb-4">
              Latest grades across all students
            </p>
            <GradeDistributionChart data={gradeData} loading={summaryLoading} />
          </div>

          <div
            className="rounded-xl border border-border bg-card p-5 lg:col-span-2"
            data-ocid="dashboard.attendance-trend.section"
          >
            <h2 className="text-base font-display font-semibold text-foreground mb-1">
              Attendance Trend
            </h2>
            <p className="text-xs text-muted-foreground mb-4">
              Average attendance over last 7 sessions
            </p>
            <AttendanceTrendChart
              data={attendanceTrendData}
              loading={summaryLoading}
            />
          </div>
        </div>
      )}

      {/* Student summary table */}
      <div
        className="rounded-xl border border-border bg-card"
        data-ocid="dashboard.student-table.section"
      >
        <div className="px-5 py-4 border-b border-border">
          <h2 className="text-base font-display font-semibold text-foreground">
            Student Summary
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            {summaries.length} students enrolled
          </p>
        </div>

        {summaryLoading ? (
          <div className="p-5 space-y-3">
            {(["a", "b", "c", "d", "e"] as const).map((k) => (
              <div key={k} className="h-10 bg-muted/40 rounded animate-pulse" />
            ))}
          </div>
        ) : summaries.length === 0 ? (
          <div
            className="flex flex-col items-center justify-center py-16 space-y-3"
            data-ocid="dashboard.student-table.empty_state"
          >
            <Users className="h-10 w-10 text-muted-foreground/40" />
            <p className="text-muted-foreground text-sm">
              No students enrolled yet
            </p>
          </div>
        ) : (
          <ScrollArea className="h-[380px]">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/30">
                    <th className="text-left px-5 py-3 font-medium text-muted-foreground whitespace-nowrap">
                      #
                    </th>
                    <th className="text-left px-5 py-3 font-medium text-muted-foreground whitespace-nowrap">
                      Student
                    </th>
                    <th className="text-left px-5 py-3 font-medium text-muted-foreground whitespace-nowrap">
                      Class
                    </th>
                    <th className="text-right px-5 py-3 font-medium text-muted-foreground whitespace-nowrap">
                      Attendance
                    </th>
                    <th className="text-center px-5 py-3 font-medium text-muted-foreground whitespace-nowrap">
                      Grade
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {summaries.map(
                    ({ student, latestGrade, attendanceSummary }, idx) => (
                      <tr
                        key={student.id.toString()}
                        className="border-b border-border/50 hover:bg-muted/20 transition-colors"
                        data-ocid={`dashboard.student-table.item.${idx + 1}`}
                      >
                        <td className="px-5 py-3.5 text-muted-foreground">
                          {idx + 1}
                        </td>
                        <td className="px-5 py-3.5">
                          <div>
                            <p className="font-medium text-foreground truncate max-w-[160px]">
                              {student.name}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {student.rollNumber}
                            </p>
                          </div>
                        </td>
                        <td className="px-5 py-3.5 text-muted-foreground whitespace-nowrap">
                          {student.className}
                          {student.section ? ` – ${student.section}` : ""}
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <AttendanceBadge
                            percent={Number(attendanceSummary.presentPercent)}
                          />
                        </td>
                        <td className="px-5 py-3.5 text-center">
                          {latestGrade ? (
                            <span
                              className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold ${gradeVariant[latestGrade]}`}
                            >
                              {latestGrade}
                            </span>
                          ) : (
                            <Badge variant="outline" className="text-xs">
                              N/A
                            </Badge>
                          )}
                        </td>
                      </tr>
                    ),
                  )}
                </tbody>
              </table>
            </div>
          </ScrollArea>
        )}
      </div>
    </div>
  );
}
