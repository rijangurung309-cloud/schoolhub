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
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { useAddMark, useListStudents } from "../hooks/useQueries";

const schema = z.object({
  studentId: z.string().min(1, "Student is required"),
  subject: z.string().min(2, "Subject is required"),
  marks: z
    .string()
    .min(1, "Marks are required")
    .refine(
      (v) => !Number.isNaN(Number(v)) && Number(v) >= 0,
      "Must be a valid number",
    ),
  totalMarks: z
    .string()
    .min(1, "Total marks are required")
    .refine(
      (v) => !Number.isNaN(Number(v)) && Number(v) > 0,
      "Must be a positive number",
    ),
});

type FormValues = z.infer<typeof schema>;

interface AddMarkModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  preselectedStudentId?: string;
}

const SUBJECTS = [
  "Mathematics",
  "English",
  "Science",
  "Social Studies",
  "Hindi",
  "Physics",
  "Chemistry",
  "Biology",
  "History",
  "Geography",
  "Computer Science",
  "Physical Education",
];

export function AddMarkModal({
  open,
  onOpenChange,
  preselectedStudentId,
}: AddMarkModalProps) {
  const addMark = useAddMark();
  const { data: students = [] } = useListStudents();
  const [subjectValue, setSubjectValue] = useState("");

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
      studentId: preselectedStudentId ?? "",
    },
  });

  const studentId = watch("studentId");

  const onSubmit = async (data: FormValues) => {
    try {
      await addMark.mutateAsync({
        studentId: BigInt(data.studentId),
        subject: data.subject,
        marks: BigInt(data.marks),
        totalMarks: BigInt(data.totalMarks),
      });
      toast.success("Mark added successfully");
      reset({ studentId: preselectedStudentId ?? "" });
      setSubjectValue("");
      onOpenChange(false);
    } catch {
      toast.error("Failed to add mark");
    }
  };

  const handleClose = () => {
    reset({ studentId: preselectedStudentId ?? "" });
    setSubjectValue("");
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[480px]" data-ocid="add_mark.dialog">
        <DialogHeader>
          <DialogTitle className="font-display text-lg">
            Add Mark Entry
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 mt-2">
          {!preselectedStudentId && (
            <div className="space-y-1.5">
              <Label>Student</Label>
              <Select
                value={studentId}
                onValueChange={(v) =>
                  setValue("studentId", v, { shouldValidate: true })
                }
              >
                <SelectTrigger data-ocid="add_mark.student.select">
                  <SelectValue placeholder="Select student" />
                </SelectTrigger>
                <SelectContent>
                  {students.map((s) => (
                    <SelectItem key={s.id.toString()} value={s.id.toString()}>
                      {s.name} — Roll {s.rollNumber}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.studentId && (
                <p
                  className="text-xs text-destructive"
                  data-ocid="add_mark.student.field_error"
                >
                  {errors.studentId.message}
                </p>
              )}
            </div>
          )}

          <div className="space-y-1.5">
            <Label>Subject</Label>
            <Select
              value={subjectValue}
              onValueChange={(v) => {
                setSubjectValue(v);
                setValue("subject", v, { shouldValidate: true });
              }}
            >
              <SelectTrigger data-ocid="add_mark.subject.select">
                <SelectValue placeholder="Select subject" />
              </SelectTrigger>
              <SelectContent>
                {SUBJECTS.map((s) => (
                  <SelectItem key={s} value={s}>
                    {s}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.subject && (
              <p
                className="text-xs text-destructive"
                data-ocid="add_mark.subject.field_error"
              >
                {errors.subject.message}
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="marks">Marks Obtained</Label>
              <Input
                id="marks"
                type="number"
                min="0"
                placeholder="85"
                data-ocid="add_mark.marks.input"
                {...register("marks")}
              />
              {errors.marks && (
                <p
                  className="text-xs text-destructive"
                  data-ocid="add_mark.marks.field_error"
                >
                  {errors.marks.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="totalMarks">Total Marks</Label>
              <Input
                id="totalMarks"
                type="number"
                min="1"
                placeholder="100"
                data-ocid="add_mark.total_marks.input"
                {...register("totalMarks")}
              />
              {errors.totalMarks && (
                <p
                  className="text-xs text-destructive"
                  data-ocid="add_mark.total_marks.field_error"
                >
                  {errors.totalMarks.message}
                </p>
              )}
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              data-ocid="add_mark.cancel_button"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting || addMark.isPending}
              data-ocid="add_mark.submit_button"
            >
              {addMark.isPending ? "Adding..." : "Add Mark"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
