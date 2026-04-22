import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Download,
  FileSpreadsheet,
  FileText,
  GraduationCap,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import {
  useListStudents,
  useListStudentsWithSummary,
} from "../hooks/useQueries";
import type { AttendanceSummary, Student } from "../types";

// ── CSV helpers ───────────────────────────────────────────────────────────────
function downloadCsv(filename: string, rows: string[][]) {
  const header = rows[0];
  const body = rows.slice(1);
  const csv = [header, ...body]
    .map((row) =>
      row
        .map((cell) => {
          const s = String(cell ?? "");
          return s.includes(",") || s.includes('"') || s.includes("\n")
            ? `"${s.replace(/"/g, '""')}"`
            : s;
        })
        .join(","),
    )
    .join("\n");

  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function buildStudentsCsv(students: Student[]): string[][] {
  const header = [
    "Name",
    "Roll Number",
    "Email",
    "Class",
    "Section",
    "Enrollment Status",
  ];
  const rows = students.map((s) => [
    s.name,
    s.rollNumber,
    s.email,
    s.className,
    s.section,
    s.enrollmentStatus,
  ]);
  return [header, ...rows];
}

type SummaryRow = {
  student: Student;
  latestGrade?: string;
  attendanceSummary: AttendanceSummary;
};

function buildAttendanceCsv(summaries: SummaryRow[]): string[][] {
  const header = [
    "Student Name",
    "Roll Number",
    "Attendance %",
    "Present Days",
    "Absent Days",
    "Leave Days",
    "Total Days",
  ];
  const rows = summaries.map(({ student, attendanceSummary: a }) => [
    student.name,
    student.rollNumber,
    String(a.presentPercent),
    String(a.presentDays),
    String(a.absentDays),
    String(a.leaveDays),
    String(a.totalDays),
  ]);
  return [header, ...rows];
}

function buildMarksCsv(summaries: SummaryRow[]): string[][] {
  const header = ["Student Name", "Roll Number", "Class", "Latest Grade"];
  const rows = summaries.map(({ student, latestGrade }) => [
    student.name,
    student.rollNumber,
    student.className,
    latestGrade ?? "N/A",
  ]);
  return [header, ...rows];
}

// ── Export Card ───────────────────────────────────────────────────────────────
interface ExportCardProps {
  title: string;
  description: string;
  icon: React.ReactNode;
  columns: string[];
  onExport: () => void;
  loading: boolean;
  ocid: string;
}

function ExportCard({
  title,
  description,
  icon,
  columns,
  onExport,
  loading,
  ocid,
}: ExportCardProps) {
  return (
    <div className="rounded-xl border border-border bg-card p-6 space-y-4 hover:shadow-md transition-smooth">
      <div className="flex items-start gap-4">
        <div className="rounded-lg bg-primary/10 p-3 text-primary shrink-0">
          {icon}
        </div>
        <div className="min-w-0">
          <h3 className="font-display font-semibold text-foreground">
            {title}
          </h3>
          <p className="text-sm text-muted-foreground mt-0.5">{description}</p>
        </div>
      </div>

      <div className="space-y-1.5">
        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
          Columns included
        </p>
        <div className="flex flex-wrap gap-1.5">
          {columns.map((col) => (
            <span
              key={col}
              className="inline-flex items-center rounded-md bg-muted px-2 py-0.5 text-xs text-muted-foreground font-medium"
            >
              {col}
            </span>
          ))}
        </div>
      </div>

      <Button
        onClick={onExport}
        disabled={loading}
        className="w-full"
        data-ocid={ocid}
      >
        {loading ? (
          <>
            <div className="h-4 w-4 rounded-full border-2 border-primary-foreground/30 border-t-primary-foreground animate-spin mr-2" />
            Preparing...
          </>
        ) : (
          <>
            <Download className="h-4 w-4 mr-2" />
            Download CSV
          </>
        )}
      </Button>
    </div>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────
export default function ReportsPage() {
  const { data: students = [], isLoading: studentsLoading } = useListStudents();
  const { data: summaries = [], isLoading: summaryLoading } =
    useListStudentsWithSummary();

  const [exportingStudents, setExportingStudents] = useState(false);
  const [exportingMarks, setExportingMarks] = useState(false);
  const [exportingAttendance, setExportingAttendance] = useState(false);

  const handleExportStudents = async () => {
    if (studentsLoading) {
      toast.info("Student data is still loading. Please wait.");
      return;
    }
    setExportingStudents(true);
    try {
      const rows = buildStudentsCsv(students);
      downloadCsv("students.csv", rows);
      toast.success(`Exported ${students.length} students`);
    } catch {
      toast.error("Failed to export students");
    } finally {
      setExportingStudents(false);
    }
  };

  const handleExportMarks = async () => {
    if (summaryLoading) {
      toast.info("Marks data is still loading. Please wait.");
      return;
    }
    setExportingMarks(true);
    try {
      const rows = buildMarksCsv(summaries);
      downloadCsv("marks.csv", rows);
      toast.success(`Exported marks for ${summaries.length} students`);
    } catch {
      toast.error("Failed to export marks");
    } finally {
      setExportingMarks(false);
    }
  };

  const handleExportAttendance = async () => {
    if (summaryLoading) {
      toast.info("Attendance data is still loading. Please wait.");
      return;
    }
    setExportingAttendance(true);
    try {
      const rows = buildAttendanceCsv(summaries);
      downloadCsv("attendance.csv", rows);
      toast.success(`Exported attendance for ${summaries.length} students`);
    } catch {
      toast.error("Failed to export attendance");
    } finally {
      setExportingAttendance(false);
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-8" data-ocid="reports.page">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-display font-bold text-foreground">
          Reports & Exports
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          Download school data as CSV files for offline analysis
        </p>
      </div>

      <Separator />

      {/* Summary stats */}
      <div
        className="grid grid-cols-2 sm:grid-cols-3 gap-4"
        data-ocid="reports.summary.section"
      >
        <div className="rounded-xl border border-border bg-muted/30 px-5 py-4">
          <p className="text-xs text-muted-foreground font-medium">
            Total Students
          </p>
          <p className="text-2xl font-display font-bold text-foreground mt-1">
            {studentsLoading ? "—" : students.length}
          </p>
        </div>
        <div className="rounded-xl border border-border bg-muted/30 px-5 py-4">
          <p className="text-xs text-muted-foreground font-medium">
            With Grades
          </p>
          <p className="text-2xl font-display font-bold text-foreground mt-1">
            {summaryLoading
              ? "—"
              : summaries.filter((s) => s.latestGrade).length}
          </p>
        </div>
        <div className="rounded-xl border border-border bg-muted/30 px-5 py-4 col-span-2 sm:col-span-1">
          <p className="text-xs text-muted-foreground font-medium">
            With Attendance
          </p>
          <p className="text-2xl font-display font-bold text-foreground mt-1">
            {summaryLoading
              ? "—"
              : summaries.filter(
                  (s) => Number(s.attendanceSummary.totalDays) > 0,
                ).length}
          </p>
        </div>
      </div>

      {/* Export cards */}
      <div>
        <h2 className="text-base font-display font-semibold text-foreground mb-4">
          Available Exports
        </h2>
        <div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
          data-ocid="reports.exports.section"
        >
          <ExportCard
            title="Students"
            description="Complete list of all enrolled students with their details."
            icon={<GraduationCap className="h-5 w-5" />}
            columns={[
              "Name",
              "Roll Number",
              "Email",
              "Class",
              "Section",
              "Status",
            ]}
            onExport={handleExportStudents}
            loading={exportingStudents || studentsLoading}
            ocid="reports.export-students.button"
          />
          <ExportCard
            title="Marks & Grades"
            description="Latest grades and academic performance per student."
            icon={<FileText className="h-5 w-5" />}
            columns={["Student Name", "Roll Number", "Class", "Latest Grade"]}
            onExport={handleExportMarks}
            loading={exportingMarks || summaryLoading}
            ocid="reports.export-marks.button"
          />
          <ExportCard
            title="Attendance"
            description="Attendance summary with present, absent, and leave totals."
            icon={<FileSpreadsheet className="h-5 w-5" />}
            columns={[
              "Student Name",
              "Roll Number",
              "Attendance %",
              "Present",
              "Absent",
              "Leave",
              "Total",
            ]}
            onExport={handleExportAttendance}
            loading={exportingAttendance || summaryLoading}
            ocid="reports.export-attendance.button"
          />
        </div>
      </div>

      {/* Info note */}
      <div className="rounded-xl border border-border bg-muted/20 p-5 flex gap-3 items-start">
        <Download className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
        <p className="text-sm text-muted-foreground">
          All exports are generated in your browser as CSV files compatible with
          Excel, Google Sheets, and most data analysis tools. No data leaves the
          network.
        </p>
      </div>
    </div>
  );
}
