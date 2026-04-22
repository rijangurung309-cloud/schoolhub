import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Calendar, CheckCircle, Clock, XCircle } from "lucide-react";
import { useAuth } from "../hooks/use-auth";
import {
  useGetAttendanceByStudent,
  useGetAttendanceSummary,
  useListStudents,
} from "../hooks/useQueries";
import type { Student } from "../types";
import { AttendanceStatus } from "../types";

const statusIcon: Record<AttendanceStatus, React.ReactNode> = {
  [AttendanceStatus.present]: <CheckCircle className="h-4 w-4 text-primary" />,
  [AttendanceStatus.absent]: <XCircle className="h-4 w-4 text-destructive" />,
  [AttendanceStatus.leave]: (
    <Clock className="h-4 w-4 text-accent-foreground" />
  ),
};

const statusLabel: Record<AttendanceStatus, string> = {
  [AttendanceStatus.present]: "Present",
  [AttendanceStatus.absent]: "Absent",
  [AttendanceStatus.leave]: "Leave",
};

function ChildAttendanceContent({ student }: { student: Student }) {
  const { data: records = [], isLoading: recordsLoading } =
    useGetAttendanceByStudent(student.id);
  const { data: summary, isLoading: summaryLoading } = useGetAttendanceSummary(
    student.id,
  );

  const sorted = [...records].sort((a, b) => Number(b.date) - Number(a.date));

  return (
    <div className="space-y-6">
      {/* Summary cards */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
        {summaryLoading
          ? ["s1", "s2", "s3", "s4", "s5"].map((k) => (
              <Skeleton key={k} className="h-20 w-full rounded-xl" />
            ))
          : summary
            ? [
                { label: "Total Days", value: Number(summary.totalDays) },
                { label: "Present", value: Number(summary.presentDays) },
                { label: "Absent", value: Number(summary.absentDays) },
                { label: "Leave", value: Number(summary.leaveDays) },
                {
                  label: "Attendance",
                  value: `${Number(summary.presentPercent)}%`,
                },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-xl border border-border bg-card p-4 text-center"
                >
                  <p className="text-xs text-muted-foreground font-display">
                    {item.label}
                  </p>
                  <p className="text-xl font-display font-bold text-foreground mt-1">
                    {item.value}
                  </p>
                </div>
              ))
            : null}
      </div>

      {/* Records table */}
      <div className="rounded-xl border border-border bg-card overflow-hidden shadow-sm">
        <div className="px-5 py-4 bg-muted/20 border-b border-border flex items-center gap-2">
          <Calendar className="h-4 w-4 text-primary" />
          <h2 className="font-display font-semibold text-foreground">
            Attendance History
          </h2>
        </div>

        {recordsLoading ? (
          <div className="p-5 space-y-3">
            {["r1", "r2", "r3"].map((k) => (
              <Skeleton key={k} className="h-10 w-full rounded-lg" />
            ))}
          </div>
        ) : sorted.length === 0 ? (
          <div
            className="py-12 text-center"
            data-ocid="child_attendance.empty_state"
          >
            <Calendar className="h-10 w-10 mx-auto text-muted-foreground mb-3" />
            <p className="font-display font-semibold text-foreground">
              No attendance records
            </p>
            <p className="text-sm text-muted-foreground mt-1">
              Attendance records will appear here once marked.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left px-5 py-3 font-medium text-muted-foreground font-display">
                    Date
                  </th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground font-display">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {sorted.map((record, idx) => (
                  <tr
                    key={record.id.toString()}
                    className="hover:bg-muted/20 transition-colors"
                    data-ocid={`child_attendance.item.${idx + 1}`}
                  >
                    <td className="px-5 py-3 font-medium text-foreground">
                      {new Date(
                        Number(record.date) / 1_000_000,
                      ).toLocaleDateString("en-IN", {
                        weekday: "short",
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        {statusIcon[record.status]}
                        <span className="text-foreground">
                          {statusLabel[record.status]}
                        </span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Overall badge */}
      {summary && (
        <div className="flex justify-end">
          <Badge
            variant={
              Number(summary.presentPercent) >= 75 ? "default" : "destructive"
            }
          >
            Overall Attendance: {Number(summary.presentPercent)}%
          </Badge>
        </div>
      )}
    </div>
  );
}

export default function ChildAttendancePage() {
  const { userProfile } = useAuth();
  const { data: students = [], isLoading } = useListStudents();

  const childStudent =
    students.find(
      (s) => s.name.toLowerCase() === (userProfile?.name ?? "").toLowerCase(),
    ) ??
    students[0] ??
    null;

  return (
    <div className="p-4 sm:p-6 space-y-6" data-ocid="child_attendance.page">
      <div>
        <h1 className="text-2xl font-display font-bold text-foreground">
          Child Attendance
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Track your child's attendance history and summary
        </p>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
            {["a1", "a2", "a3", "a4", "a5"].map((k) => (
              <Skeleton key={k} className="h-20 w-full rounded-xl" />
            ))}
          </div>
          <Skeleton className="h-64 w-full rounded-xl" />
        </div>
      ) : childStudent ? (
        <ChildAttendanceContent student={childStudent} />
      ) : (
        <div
          className="rounded-xl border border-border bg-card p-12 text-center"
          data-ocid="child_attendance.empty_state"
        >
          <Calendar className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <p className="font-display font-semibold text-foreground">
            No child record found
          </p>
          <p className="text-sm text-muted-foreground mt-1">
            Contact the school to link your child's attendance tracking.
          </p>
        </div>
      )}
    </div>
  );
}
