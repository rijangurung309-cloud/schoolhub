import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "@tanstack/react-router";
import { Eye, Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { AddMarkModal } from "../components/AddMarkModal";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { EditMarkModal } from "../components/EditMarkModal";
import { GradeBadge } from "../components/GradeBadge";
import {
  useDeleteMark,
  useListMarksByStudent,
  useListStudents,
} from "../hooks/useQueries";
import type { Mark, StudentId } from "../types";

interface MarkRowProps {
  mark: Mark;
  studentName: string;
  idx: number;
  onEdit: (m: Mark) => void;
  onDelete: (m: Mark) => void;
}

function MarkRow({ mark, studentName, idx, onEdit, onDelete }: MarkRowProps) {
  return (
    <tr
      className="hover:bg-muted/20 transition-colors"
      data-ocid={`marks.item.${idx + 1}`}
    >
      <td className="px-4 py-3">
        <Link
          to="/students/$studentId"
          params={{ studentId: mark.studentId.toString() }}
          className="font-medium text-foreground hover:text-primary transition-colors"
        >
          {studentName}
        </Link>
      </td>
      <td className="px-4 py-3 text-foreground">{mark.subject}</td>
      <td className="px-4 py-3 text-center font-mono text-xs text-muted-foreground">
        {mark.marks.toString()}/{mark.totalMarks.toString()}
      </td>
      <td className="px-4 py-3 text-center">
        <div className="flex justify-center">
          <GradeBadge grade={mark.grade} />
        </div>
      </td>
      <td className="px-4 py-3 text-muted-foreground hidden sm:table-cell text-xs">
        {new Date(Number(mark.dateRecorded) / 1_000_000).toLocaleDateString()}
      </td>
      <td className="px-4 py-3">
        <div className="flex items-center justify-end gap-1">
          <Link
            to="/students/$studentId"
            params={{ studentId: mark.studentId.toString() }}
          >
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              data-ocid={`marks.view_button.${idx + 1}`}
            >
              <Eye className="h-4 w-4" />
            </Button>
          </Link>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={() => onEdit(mark)}
            data-ocid={`marks.edit_button.${idx + 1}`}
          >
            <Pencil className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-destructive hover:text-destructive"
            onClick={() => onDelete(mark)}
            data-ocid={`marks.delete_button.${idx + 1}`}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </td>
    </tr>
  );
}

// Fetch all marks for all students and flatten
function AllMarks({
  students,
}: { students: Array<{ id: bigint; name: string }> }) {
  const [addOpen, setAddOpen] = useState(false);
  const [editMark, setEditMark] = useState<Mark | null>(null);
  const [editStudentId, setEditStudentId] = useState<StudentId | null>(null);
  const [deleteMark, setDeleteMark] = useState<Mark | null>(null);
  const deleteMarkMutation = useDeleteMark();

  // We need marks per student — gather all student IDs
  // We'll render per-student rows grouped together
  // studentMap could be used for quick name lookups

  const handleDelete = async () => {
    if (!deleteMark) return;
    try {
      await deleteMarkMutation.mutateAsync({
        id: deleteMark.id,
        studentId: deleteMark.studentId,
      });
      toast.success("Mark deleted");
      setDeleteMark(null);
    } catch {
      toast.error("Failed to delete mark");
    }
  };

  return (
    <>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground">
            Marks
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            View and manage student marks
          </p>
        </div>
        <Button onClick={() => setAddOpen(true)} data-ocid="marks.add_button">
          <Plus className="h-4 w-4 mr-2" />
          Add Mark
        </Button>
      </div>

      {students.map((s) => (
        <StudentMarksSection
          key={s.id.toString()}
          studentId={s.id}
          studentName={s.name}
          onEdit={(m) => {
            setEditMark(m);
            setEditStudentId(s.id);
          }}
          onDelete={setDeleteMark}
        />
      ))}

      <AddMarkModal open={addOpen} onOpenChange={setAddOpen} />
      <EditMarkModal
        open={!!editMark}
        onOpenChange={(open) => !open && setEditMark(null)}
        mark={editMark}
        studentId={editStudentId}
      />
      <ConfirmDialog
        open={!!deleteMark}
        onOpenChange={(open) => !open && setDeleteMark(null)}
        title="Delete Mark"
        description="Are you sure you want to delete this mark entry? This cannot be undone."
        confirmLabel="Delete Mark"
        onConfirm={handleDelete}
      />
    </>
  );
}

function StudentMarksSection({
  studentId,
  studentName,
  onEdit,
  onDelete,
}: {
  studentId: bigint;
  studentName: string;
  onEdit: (m: Mark) => void;
  onDelete: (m: Mark) => void;
}) {
  const { data: marks = [], isLoading } = useListMarksByStudent(studentId);

  if (isLoading) {
    return (
      <div className="mb-4 rounded-xl border border-border bg-card p-4 shadow-sm">
        <Skeleton className="h-5 w-48 mb-3" />
        <Skeleton className="h-10 w-full" />
      </div>
    );
  }

  if (marks.length === 0) return null;

  return (
    <div className="mb-4 rounded-xl border border-border bg-card overflow-hidden shadow-sm">
      <div className="px-4 py-3 bg-muted/20 border-b border-border flex items-center justify-between">
        <h3 className="font-display font-semibold text-sm text-foreground">
          {studentName}
        </h3>
        <Badge variant="secondary" className="text-xs">
          {marks.length} entries
        </Badge>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border">
              <th className="text-left px-4 py-2.5 font-medium text-muted-foreground font-display text-xs">
                Student
              </th>
              <th className="text-left px-4 py-2.5 font-medium text-muted-foreground font-display text-xs">
                Subject
              </th>
              <th className="text-center px-4 py-2.5 font-medium text-muted-foreground font-display text-xs">
                Score
              </th>
              <th className="text-center px-4 py-2.5 font-medium text-muted-foreground font-display text-xs">
                Grade
              </th>
              <th className="text-left px-4 py-2.5 font-medium text-muted-foreground font-display text-xs hidden sm:table-cell">
                Date
              </th>
              <th className="text-right px-4 py-2.5 font-medium text-muted-foreground font-display text-xs">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {marks.map((mark, idx) => (
              <MarkRow
                key={mark.id.toString()}
                mark={mark}
                studentName={studentName}
                idx={idx}
                onEdit={onEdit}
                onDelete={onDelete}
              />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function MarksPage() {
  const { data: students = [], isLoading } = useListStudents();

  if (isLoading) {
    return (
      <div className="p-4 sm:p-6 space-y-4" data-ocid="marks.loading_state">
        <Skeleton className="h-8 w-48" />
        {["mk1", "mk2", "mk3"].map((k) => (
          <Skeleton key={k} className="h-32 w-full rounded-xl" />
        ))}
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6" data-ocid="marks.page">
      <AllMarks students={students} />
      {students.length === 0 && (
        <div
          className="rounded-xl border border-border bg-card p-12 text-center"
          data-ocid="marks.empty_state"
        >
          <p className="font-display font-semibold text-foreground">
            No students found
          </p>
          <p className="text-sm text-muted-foreground mt-1">
            Add students first, then record their marks.
          </p>
          <Link to="/students">
            <Button variant="outline" className="mt-4">
              Go to Students
            </Button>
          </Link>
        </div>
      )}
    </div>
  );
}
