import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";
import { CalendarIcon } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import {
  useGetAttendanceSummary,
  useListStudents,
  useMarkAttendance,
} from "../hooks/useQueries";
import type { Student } from "../types";
import { AttendanceStatus } from "../types";

const CLASS_OPTIONS = [
  "All",
  "1",
  "2",
  "3",
  "4",
  "5",
  "6",
  "7",
  "8",
  "9",
  "10",
  "11",
  "12",
];
const SECTION_OPTIONS = ["All", "A", "B", "C", "D", "E"];

const statusColors: Record<AttendanceStatus, string> = {
  [AttendanceStatus.present]:
    "bg-primary/15 text-primary border-primary/30 hover:bg-primary/25",
  [AttendanceStatus.absent]:
    "bg-destructive/15 text-destructive border-destructive/30 hover:bg-destructive/25",
  [AttendanceStatus.leave]:
    "bg-accent/40 text-accent-foreground border-accent/50 hover:bg-accent/60",
};

function StudentAttendanceRow({
  student,
  date,
  idx,
}: {
  student: Student;
  date: string;
  idx: number;
}) {
  const [status, setStatus] = useState<AttendanceStatus | null>(null);
  const markAttendance = useMarkAttendance();

  const handleMark = async (s: AttendanceStatus) => {
    const dateTs = BigInt(new Date(date).getTime()) * BigInt(1_000_000);
    try {
      await markAttendance.mutateAsync({
        studentId: student.id,
        date: dateTs,
        status: s,
      });
      setStatus(s);
      toast.success(`Marked ${s} for ${student.name}`);
    } catch {
      toast.error("Failed to mark attendance");
    }
  };

  return (
    <tr
      className="hover:bg-muted/20 transition-colors"
      data-ocid={`attendance.item.${idx + 1}`}
    >
      <td className="px-4 py-3">
        <div className="font-medium text-foreground">{student.name}</div>
        <div className="text-xs text-muted-foreground">
          Roll {student.rollNumber}
        </div>
      </td>
      <td className="px-4 py-3 text-muted-foreground hidden sm:table-cell">
        Class {student.className} – {student.section}
      </td>
      <td className="px-4 py-3">
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              AttendanceStatus.present,
              AttendanceStatus.absent,
              AttendanceStatus.leave,
            ] as AttendanceStatus[]
          ).map((s) => (
            <button
              type="button"
              key={s}
              onClick={() => handleMark(s)}
              disabled={markAttendance.isPending}
              className={`text-xs px-2.5 py-1 rounded-full border font-medium transition-all ${
                status === s
                  ? statusColors[s]
                  : "bg-muted/30 text-muted-foreground border-border hover:bg-muted"
              }`}
              data-ocid={`attendance.${s}_button.${idx + 1}`}
            >
              {s.charAt(0).toUpperCase() + s.slice(1)}
            </button>
          ))}
        </div>
      </td>
    </tr>
  );
}

function AttendanceSummaryRow({
  student,
  idx,
}: { student: Student; idx: number }) {
  const { data: summary } = useGetAttendanceSummary(student.id);
  return (
    <tr
      className="hover:bg-muted/20 transition-colors"
      data-ocid={`attendance.summary_row.${idx + 1}`}
    >
      <td className="px-4 py-3 font-medium text-foreground">{student.name}</td>
      <td className="px-4 py-3 text-center text-muted-foreground">
        {summary ? Number(summary.totalDays) : "—"}
      </td>
      <td className="px-4 py-3 text-center text-primary font-medium">
        {summary ? Number(summary.presentDays) : "—"}
      </td>
      <td className="px-4 py-3 text-center text-destructive font-medium">
        {summary ? Number(summary.absentDays) : "—"}
      </td>
      <td className="px-4 py-3 text-center text-accent-foreground font-medium">
        {summary ? Number(summary.leaveDays) : "—"}
      </td>
      <td className="px-4 py-3 text-center">
        {summary ? (
          <Badge
            variant={
              Number(summary.presentPercent) >= 75 ? "default" : "destructive"
            }
            className="text-xs"
          >
            {Number(summary.presentPercent)}%
          </Badge>
        ) : (
          "—"
        )}
      </td>
    </tr>
  );
}

export default function AttendancePage() {
  const today = new Date().toISOString().split("T")[0];
  const [selectedDate, setSelectedDate] = useState(today);
  const [classFilter, setClassFilter] = useState("All");
  const [sectionFilter, setSectionFilter] = useState("All");
  const { data: students = [], isLoading } = useListStudents();

  const filtered = students.filter((s) => {
    const matchClass = classFilter === "All" || s.className === classFilter;
    const matchSection = sectionFilter === "All" || s.section === sectionFilter;
    return matchClass && matchSection;
  });

  return (
    <div className="p-4 sm:p-6 space-y-6" data-ocid="attendance.page">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground">
            Attendance
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Mark and track student attendance
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="border border-input rounded-md px-3 py-2 text-sm bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            data-ocid="attendance.date_input"
          />
          <Select value={classFilter} onValueChange={setClassFilter}>
            <SelectTrigger
              className="w-32"
              data-ocid="attendance.class_filter.select"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {CLASS_OPTIONS.map((c) => (
                <SelectItem key={c} value={c}>
                  {c === "All" ? "All Classes" : `Class ${c}`}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={sectionFilter} onValueChange={setSectionFilter}>
            <SelectTrigger
              className="w-32"
              data-ocid="attendance.section_filter.select"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {SECTION_OPTIONS.map((s) => (
                <SelectItem key={s} value={s}>
                  {s === "All" ? "All Sections" : `Section ${s}`}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Mark section */}
      <div className="rounded-xl border border-border bg-card overflow-hidden shadow-sm">
        <div className="px-5 py-4 bg-muted/20 border-b border-border flex items-center gap-2">
          <CalendarIcon className="h-4 w-4 text-primary" />
          <div>
            <h2 className="font-display font-semibold text-foreground">
              Mark Attendance —{" "}
              {format(new Date(`${selectedDate}T00:00:00`), "MMMM d, yyyy")}
            </h2>
            <p className="text-xs text-muted-foreground">
              Click buttons to record each student's status
            </p>
          </div>
        </div>
        {isLoading ? (
          <div className="p-5 space-y-3">
            {["a1", "a2", "a3"].map((k) => (
              <Skeleton key={k} className="h-14 w-full rounded-lg" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-10 text-center" data-ocid="attendance.empty_state">
            <p className="text-muted-foreground text-sm">
              No students match the current filters.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground font-display">
                    Student
                  </th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground font-display hidden sm:table-cell">
                    Class
                  </th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground font-display">
                    Mark As
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((student, idx) => (
                  <StudentAttendanceRow
                    key={student.id.toString()}
                    student={student}
                    date={selectedDate}
                    idx={idx}
                  />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Summary */}
      <div className="rounded-xl border border-border bg-card overflow-hidden shadow-sm">
        <div className="px-5 py-4 bg-muted/20 border-b border-border">
          <h2 className="font-display font-semibold text-foreground">
            Attendance Summary
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Cumulative totals for all students
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left px-4 py-3 font-medium text-muted-foreground font-display">
                  Student
                </th>
                <th className="text-center px-4 py-3 font-medium text-muted-foreground font-display">
                  Total
                </th>
                <th className="text-center px-4 py-3 font-medium text-muted-foreground font-display">
                  Present
                </th>
                <th className="text-center px-4 py-3 font-medium text-muted-foreground font-display">
                  Absent
                </th>
                <th className="text-center px-4 py-3 font-medium text-muted-foreground font-display">
                  Leave
                </th>
                <th className="text-center px-4 py-3 font-medium text-muted-foreground font-display">
                  %
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map((student, idx) => (
                <AttendanceSummaryRow
                  key={student.id.toString()}
                  student={student}
                  idx={idx}
                />
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
