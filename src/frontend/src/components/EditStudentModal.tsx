import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { useUpdateStudent } from "../hooks/useQueries";
import type { Student } from "../types";
import { EnrollmentStatus } from "../types";

const schema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  rollNumber: z.string().min(1, "Roll number is required"),
  email: z.string().email("Invalid email address"),
  className: z.string().min(1, "Class is required"),
  section: z.string().min(1, "Section is required"),
  enrollmentStatus: z.nativeEnum(EnrollmentStatus),
});

type FormValues = z.infer<typeof schema>;

interface EditStudentModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  student: Student | null;
}

const CLASS_OPTIONS = [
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
const SECTION_OPTIONS = ["A", "B", "C", "D", "E"];

export function EditStudentModal({
  open,
  onOpenChange,
  student,
}: EditStudentModalProps) {
  const updateStudent = useUpdateStudent();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      enrollmentStatus: EnrollmentStatus.active,
    },
  });

  const className = watch("className");
  const section = watch("section");
  const enrollmentStatus = watch("enrollmentStatus");

  useEffect(() => {
    if (student) {
      reset({
        name: student.name,
        rollNumber: student.rollNumber,
        email: student.email,
        className: student.className,
        section: student.section,
        enrollmentStatus: student.enrollmentStatus,
      });
    }
  }, [student, reset]);

  const onSubmit = async (data: FormValues) => {
    if (!student) return;
    try {
      await updateStudent.mutateAsync({ id: student.id, ...data });
      toast.success("Student updated successfully");
      onOpenChange(false);
    } catch {
      toast.error("Failed to update student");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="sm:max-w-[500px]"
        data-ocid="edit_student.dialog"
      >
        <DialogHeader>
          <DialogTitle className="font-display text-lg">
            Edit Student
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 mt-2">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2 space-y-1.5">
              <Label htmlFor="edit-name">Full Name</Label>
              <Input
                id="edit-name"
                data-ocid="edit_student.name.input"
                {...register("name")}
              />
              {errors.name && (
                <p
                  className="text-xs text-destructive"
                  data-ocid="edit_student.name.field_error"
                >
                  {errors.name.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="edit-roll">Roll Number</Label>
              <Input
                id="edit-roll"
                data-ocid="edit_student.roll_number.input"
                {...register("rollNumber")}
              />
              {errors.rollNumber && (
                <p
                  className="text-xs text-destructive"
                  data-ocid="edit_student.roll_number.field_error"
                >
                  {errors.rollNumber.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="edit-email">Email</Label>
              <Input
                id="edit-email"
                type="email"
                data-ocid="edit_student.email.input"
                {...register("email")}
              />
              {errors.email && (
                <p
                  className="text-xs text-destructive"
                  data-ocid="edit_student.email.field_error"
                >
                  {errors.email.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label>Class</Label>
              <Select
                value={className}
                onValueChange={(v) =>
                  setValue("className", v, { shouldValidate: true })
                }
              >
                <SelectTrigger data-ocid="edit_student.class.select">
                  <SelectValue placeholder="Select class" />
                </SelectTrigger>
                <SelectContent>
                  {CLASS_OPTIONS.map((c) => (
                    <SelectItem key={c} value={c}>
                      Class {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.className && (
                <p className="text-xs text-destructive">
                  {errors.className.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label>Section</Label>
              <Select
                value={section}
                onValueChange={(v) =>
                  setValue("section", v, { shouldValidate: true })
                }
              >
                <SelectTrigger data-ocid="edit_student.section.select">
                  <SelectValue placeholder="Select section" />
                </SelectTrigger>
                <SelectContent>
                  {SECTION_OPTIONS.map((s) => (
                    <SelectItem key={s} value={s}>
                      Section {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.section && (
                <p className="text-xs text-destructive">
                  {errors.section.message}
                </p>
              )}
            </div>

            <div className="sm:col-span-2 space-y-1.5">
              <Label>Status</Label>
              <Select
                value={enrollmentStatus}
                onValueChange={(v) =>
                  setValue("enrollmentStatus", v as EnrollmentStatus, {
                    shouldValidate: true,
                  })
                }
              >
                <SelectTrigger data-ocid="edit_student.status.select">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={EnrollmentStatus.active}>
                    Active
                  </SelectItem>
                  <SelectItem value={EnrollmentStatus.inactive}>
                    Inactive
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              data-ocid="edit_student.cancel_button"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting || updateStudent.isPending}
              data-ocid="edit_student.submit_button"
            >
              {updateStudent.isPending ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
