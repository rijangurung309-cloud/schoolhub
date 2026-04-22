import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "@tanstack/react-router";
import { Eye, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { AddStudentModal } from "../components/AddStudentModal";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { EditStudentModal } from "../components/EditStudentModal";
import { useDeleteStudent, useListStudents } from "../hooks/useQueries";
import type { Student } from "../types";
import { EnrollmentStatus } from "../types";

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

export default function StudentsPage() {
  const [search, setSearch] = useState("");
  const [classFilter, setClassFilter] = useState("All");
  const [sectionFilter, setSectionFilter] = useState("All");
  const [addOpen, setAddOpen] = useState(false);
  const [editStudent, setEditStudent] = useState<Student | null>(null);
  const [deleteId, setDeleteId] = useState<bigint | null>(null);

  const { data: students = [], isLoading } = useListStudents();
  const deleteStudent = useDeleteStudent();

  const filtered = students.filter((s) => {
    const matchSearch =
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.rollNumber.toLowerCase().includes(search.toLowerCase()) ||
      s.email.toLowerCase().includes(search.toLowerCase());
    const matchClass = classFilter === "All" || s.className === classFilter;
    const matchSection = sectionFilter === "All" || s.section === sectionFilter;
    return matchSearch && matchClass && matchSection;
  });

  const handleDelete = async () => {
    if (deleteId === null) return;
    try {
      await deleteStudent.mutateAsync(deleteId);
      toast.success("Student deleted successfully");
      setDeleteId(null);
    } catch {
      toast.error("Failed to delete student");
    }
  };

  return (
    <div className="p-4 sm:p-6 space-y-6" data-ocid="students.page">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground">
            Students
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {students.length} total students enrolled
          </p>
        </div>
        <Button
          onClick={() => setAddOpen(true)}
          data-ocid="students.add_button"
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Student
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by name, roll number or email…"
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            data-ocid="students.search_input"
          />
        </div>
        <Select value={classFilter} onValueChange={setClassFilter}>
          <SelectTrigger
            className="w-full sm:w-36"
            data-ocid="students.class_filter.select"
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
            className="w-full sm:w-36"
            data-ocid="students.section_filter.select"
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

      {/* Table */}
      <div className="rounded-xl border border-border bg-card overflow-hidden shadow-sm">
        {isLoading ? (
          <div className="p-6 space-y-3">
            {["s1", "s2", "s3", "s4", "s5"].map((k) => (
              <Skeleton key={k} className="h-12 w-full rounded-lg" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div
            className="flex flex-col items-center justify-center py-16 text-center"
            data-ocid="students.empty_state"
          >
            <div className="h-14 w-14 rounded-full bg-muted flex items-center justify-center mb-4">
              <Search className="h-6 w-6 text-muted-foreground" />
            </div>
            <p className="font-display font-semibold text-foreground">
              No students found
            </p>
            <p className="text-sm text-muted-foreground mt-1">
              {students.length === 0
                ? "Add your first student to get started"
                : "Try adjusting your filters"}
            </p>
            {students.length === 0 && (
              <Button
                className="mt-4"
                onClick={() => setAddOpen(true)}
                data-ocid="students.empty_add_button"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add First Student
              </Button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/30">
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground font-display">
                    Name
                  </th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground font-display">
                    Roll No.
                  </th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground font-display hidden md:table-cell">
                    Email
                  </th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground font-display">
                    Class
                  </th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground font-display hidden sm:table-cell">
                    Section
                  </th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground font-display hidden lg:table-cell">
                    Status
                  </th>
                  <th className="text-right px-4 py-3 font-medium text-muted-foreground font-display">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((student, idx) => (
                  <tr
                    key={student.id.toString()}
                    className="hover:bg-muted/20 transition-colors"
                    data-ocid={`students.item.${idx + 1}`}
                  >
                    <td className="px-4 py-3">
                      <div className="font-medium text-foreground">
                        {student.name}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground font-mono text-xs">
                      {student.rollNumber}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground hidden md:table-cell truncate max-w-[180px]">
                      {student.email}
                    </td>
                    <td className="px-4 py-3 text-foreground">
                      Class {student.className}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground hidden sm:table-cell">
                      {student.section}
                    </td>
                    <td className="px-4 py-3 hidden lg:table-cell">
                      <Badge
                        variant={
                          student.enrollmentStatus === EnrollmentStatus.active
                            ? "default"
                            : "secondary"
                        }
                        className="text-xs"
                      >
                        {student.enrollmentStatus === EnrollmentStatus.active
                          ? "Active"
                          : "Inactive"}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <Link
                          to="/students/$studentId"
                          params={{ studentId: student.id.toString() }}
                        >
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            data-ocid={`students.view_button.${idx + 1}`}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                        </Link>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => setEditStudent(student)}
                          data-ocid={`students.edit_button.${idx + 1}`}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-destructive hover:text-destructive"
                          onClick={() => setDeleteId(student.id)}
                          data-ocid={`students.delete_button.${idx + 1}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modals */}
      <AddStudentModal open={addOpen} onOpenChange={setAddOpen} />
      <EditStudentModal
        open={!!editStudent}
        onOpenChange={(open) => !open && setEditStudent(null)}
        student={editStudent}
      />
      <ConfirmDialog
        open={deleteId !== null}
        onOpenChange={(open) => !open && setDeleteId(null)}
        title="Delete Student"
        description="Are you sure you want to delete this student? This action cannot be undone and will remove all associated marks and attendance records."
        confirmLabel="Delete Student"
        onConfirm={handleDelete}
      />
    </div>
  );
}
