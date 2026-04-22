import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Link, useParams } from "@tanstack/react-router";
import { ArrowLeft, Bot, Calendar, Plus } from "lucide-react";
import { useState } from "react";
import { AddMarkModal } from "../components/AddMarkModal";
import { GradeBadge } from "../components/GradeBadge";
import {
  useGetAttendanceSummary,
  useGetLatestAIComment,
  useGetStudent,
  useListMarksByStudent,
} from "../hooks/useQueries";
import { EnrollmentStatus } from "../types";

export default function StudentDetailPage() {
  const { studentId } = useParams({ strict: false }) as { studentId: string };
  const id = BigInt(studentId ?? "0");

  const [addMarkOpen, setAddMarkOpen] = useState(false);

  const { data: student, isLoading: studentLoading } = useGetStudent(id);
  const { data: marks = [], isLoading: marksLoading } =
    useListMarksByStudent(id);
  const { data: summary, isLoading: summaryLoading } =
    useGetAttendanceSummary(id);
  const { data: aiComment } = useGetLatestAIComment(id);

  const averageMark =
    marks.length > 0
      ? Math.round(
          marks.reduce(
            (acc, m) => acc + (Number(m.marks) / Number(m.totalMarks)) * 100,
            0,
          ) / marks.length,
        )
      : null;

  if (studentLoading) {
    return (
      <div className="p-6 space-y-4" data-ocid="student_detail.loading_state">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-32 w-full rounded-xl" />
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    );
  }

  if (!student) {
    return (
      <div className="p-6" data-ocid="student_detail.error_state">
        <div className="rounded-xl border border-border bg-card p-12 text-center">
          <p className="text-muted-foreground">Student not found.</p>
          <Link to="/students">
            <Button variant="outline" className="mt-4">
              Back to Students
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 space-y-6" data-ocid="student_detail.page">
      {/* Back + header */}
      <div className="flex items-center gap-3">
        <Link to="/students">
          <Button
            variant="ghost"
            size="icon"
            className="h-9 w-9"
            data-ocid="student_detail.back_button"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground">
            {student.name}
          </h1>
          <p className="text-sm text-muted-foreground">
            Roll {student.rollNumber} · Class {student.className} –{" "}
            {student.section}
          </p>
        </div>
        <div className="ml-auto">
          <Badge
            variant={
              student.enrollmentStatus === EnrollmentStatus.active
                ? "default"
                : "secondary"
            }
          >
            {student.enrollmentStatus === EnrollmentStatus.active
              ? "Active"
              : "Inactive"}
          </Badge>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-xs text-muted-foreground font-display">
            Total Marks
          </p>
          <p className="text-2xl font-display font-bold text-foreground mt-1">
            {marks.length}
          </p>
          <p className="text-xs text-muted-foreground">entries</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-xs text-muted-foreground font-display">
            Average Score
          </p>
          <p className="text-2xl font-display font-bold text-foreground mt-1">
            {averageMark !== null ? `${averageMark}%` : "—"}
          </p>
          <p className="text-xs text-muted-foreground">across subjects</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-xs text-muted-foreground font-display">
            Attendance
          </p>
          {summaryLoading ? (
            <Skeleton className="h-8 w-16 mt-1" />
          ) : (
            <p className="text-2xl font-display font-bold text-foreground mt-1">
              {summary ? `${Number(summary.presentPercent)}%` : "—"}
            </p>
          )}
          <p className="text-xs text-muted-foreground">
            {summary
              ? `${Number(summary.presentDays)}/${Number(summary.totalDays)} days`
              : "no data"}
          </p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-xs text-muted-foreground font-display">Email</p>
          <p className="text-sm font-medium text-foreground mt-1 truncate">
            {student.email}
          </p>
          <p className="text-xs text-muted-foreground">contact</p>
        </div>
      </div>

      {/* Marks section */}
      <div className="rounded-xl border border-border bg-card overflow-hidden shadow-sm">
        <div className="flex items-center justify-between px-5 py-4 border-b border-border bg-muted/20">
          <h2 className="font-display font-semibold text-foreground">
            Academic Marks
          </h2>
          <Button
            size="sm"
            onClick={() => setAddMarkOpen(true)}
            data-ocid="student_detail.add_mark_button"
          >
            <Plus className="h-3.5 w-3.5 mr-1.5" />
            Add Mark
          </Button>
        </div>

        {marksLoading ? (
          <div className="p-5 space-y-3">
            {["m1", "m2", "m3"].map((k) => (
              <Skeleton key={k} className="h-10 w-full rounded-lg" />
            ))}
          </div>
        ) : marks.length === 0 ? (
          <div
            className="py-10 text-center"
            data-ocid="student_detail.marks.empty_state"
          >
            <p className="text-muted-foreground text-sm">
              No marks recorded yet.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left px-5 py-3 font-medium text-muted-foreground font-display">
                    Subject
                  </th>
                  <th className="text-center px-4 py-3 font-medium text-muted-foreground font-display">
                    Score
                  </th>
                  <th className="text-center px-4 py-3 font-medium text-muted-foreground font-display">
                    Grade
                  </th>
                  <th className="text-right px-5 py-3 font-medium text-muted-foreground font-display hidden sm:table-cell">
                    Date
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {marks.map((mark, idx) => (
                  <tr
                    key={mark.id.toString()}
                    className="hover:bg-muted/20 transition-colors"
                    data-ocid={`student_detail.mark.${idx + 1}`}
                  >
                    <td className="px-5 py-3 font-medium text-foreground">
                      {mark.subject}
                    </td>
                    <td className="px-4 py-3 text-center text-muted-foreground font-mono text-xs">
                      {mark.marks.toString()}/{mark.totalMarks.toString()}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <div className="flex justify-center">
                        <GradeBadge grade={mark.grade} />
                      </div>
                    </td>
                    <td className="px-5 py-3 text-right text-muted-foreground hidden sm:table-cell text-xs">
                      {new Date(
                        Number(mark.dateRecorded) / 1_000_000,
                      ).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Attendance summary */}
      {summary && (
        <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <Calendar className="h-4 w-4 text-primary" />
            <h2 className="font-display font-semibold text-foreground">
              Attendance Summary
            </h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
            {[
              { label: "Total Days", value: Number(summary.totalDays) },
              { label: "Present", value: Number(summary.presentDays) },
              { label: "Absent", value: Number(summary.absentDays) },
              { label: "Leave", value: Number(summary.leaveDays) },
              {
                label: "Attendance %",
                value: `${Number(summary.presentPercent)}%`,
              },
            ].map((item) => (
              <div
                key={item.label}
                className="text-center p-3 rounded-lg bg-muted/30"
              >
                <p className="text-xs text-muted-foreground font-display">
                  {item.label}
                </p>
                <p className="text-xl font-display font-bold text-foreground mt-0.5">
                  {item.value}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* AI Comment */}
      {aiComment && (
        <div className="rounded-xl border border-primary/20 bg-primary/5 p-5 shadow-sm">
          <div className="flex items-center gap-2 mb-3">
            <Bot className="h-4 w-4 text-primary" />
            <h2 className="font-display font-semibold text-foreground">
              AI Performance Comment
            </h2>
            <span className="ml-auto text-xs text-muted-foreground">
              {new Date(
                Number(aiComment.generatedAt) / 1_000_000,
              ).toLocaleDateString()}
            </span>
          </div>
          <p className="text-sm text-foreground leading-relaxed">
            {aiComment.comment}
          </p>
        </div>
      )}

      <Separator />

      <AddMarkModal
        open={addMarkOpen}
        onOpenChange={setAddMarkOpen}
        preselectedStudentId={id.toString()}
      />
    </div>
  );
}
