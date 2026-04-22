import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "@tanstack/react-router";
import { BookOpen, GraduationCap } from "lucide-react";
import { GradeBadge } from "../components/GradeBadge";
import { useAuth } from "../hooks/use-auth";
import { useListMarksByStudent, useListStudents } from "../hooks/useQueries";
import type { Student } from "../types";

function StudentMarksView({ student }: { student: Student }) {
  const { data: marks = [], isLoading } = useListMarksByStudent(student.id);

  return (
    <div className="rounded-xl border border-border bg-card overflow-hidden shadow-sm">
      <div className="px-5 py-4 bg-muted/20 border-b border-border flex items-center gap-2">
        <GraduationCap className="h-4 w-4 text-primary" />
        <h2 className="font-display font-semibold text-foreground">
          My Academic Records
        </h2>
      </div>

      {isLoading ? (
        <div className="p-5 space-y-3">
          {["r1", "r2", "r3"].map((k) => (
            <Skeleton key={k} className="h-10 w-full rounded-lg" />
          ))}
        </div>
      ) : marks.length === 0 ? (
        <div className="py-12 text-center" data-ocid="my_records.empty_state">
          <BookOpen className="h-10 w-10 mx-auto text-muted-foreground mb-3" />
          <p className="font-display font-semibold text-foreground">
            No marks recorded yet
          </p>
          <p className="text-sm text-muted-foreground mt-1">
            Your marks will appear here once your teacher records them.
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
                  Percentage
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
                  data-ocid={`my_records.item.${idx + 1}`}
                >
                  <td className="px-5 py-3 font-medium text-foreground">
                    {mark.subject}
                  </td>
                  <td className="px-4 py-3 text-center font-mono text-xs text-muted-foreground">
                    {mark.marks.toString()}/{mark.totalMarks.toString()}
                  </td>
                  <td className="px-4 py-3 text-center text-muted-foreground">
                    {Math.round(
                      (Number(mark.marks) / Number(mark.totalMarks)) * 100,
                    )}
                    %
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
  );
}

export default function MyRecordsPage() {
  const { userProfile } = useAuth();
  const { data: students = [], isLoading } = useListStudents();

  // Find the student record matching the current user's name
  const myStudent =
    students.find(
      (s) => s.name.toLowerCase() === (userProfile?.name ?? "").toLowerCase(),
    ) ??
    students[0] ??
    null;

  return (
    <div className="p-4 sm:p-6 space-y-6" data-ocid="my_records.page">
      <div>
        <h1 className="text-2xl font-display font-bold text-foreground">
          My Records
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          View your academic performance and marks
        </p>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-48 w-full rounded-xl" />
        </div>
      ) : myStudent ? (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="rounded-xl border border-border bg-card p-4">
              <p className="text-xs text-muted-foreground font-display">Name</p>
              <p className="text-sm font-display font-semibold text-foreground mt-1 truncate">
                {myStudent.name}
              </p>
            </div>
            <div className="rounded-xl border border-border bg-card p-4">
              <p className="text-xs text-muted-foreground font-display">
                Roll No.
              </p>
              <p className="text-lg font-display font-bold text-foreground mt-1">
                {myStudent.rollNumber}
              </p>
            </div>
            <div className="rounded-xl border border-border bg-card p-4">
              <p className="text-xs text-muted-foreground font-display">
                Class
              </p>
              <p className="text-lg font-display font-bold text-foreground mt-1">
                Class {myStudent.className}
              </p>
            </div>
            <div className="rounded-xl border border-border bg-card p-4">
              <p className="text-xs text-muted-foreground font-display">
                Section
              </p>
              <p className="text-lg font-display font-bold text-foreground mt-1">
                {myStudent.section}
              </p>
            </div>
          </div>
          <StudentMarksView student={myStudent} />
        </>
      ) : (
        <div
          className="rounded-xl border border-border bg-card p-12 text-center"
          data-ocid="my_records.empty_state"
        >
          <GraduationCap className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <p className="font-display font-semibold text-foreground">
            No student record found
          </p>
          <p className="text-sm text-muted-foreground mt-1">
            Your student record hasn't been set up yet. Contact your teacher.
          </p>
        </div>
      )}
    </div>
  );
}
