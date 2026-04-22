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
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { useUpdateMark } from "../hooks/useQueries";
import type { Mark, StudentId } from "../types";

const schema = z.object({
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

interface EditMarkModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mark: Mark | null;
  studentId: StudentId | null;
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

export function EditMarkModal({
  open,
  onOpenChange,
  mark,
  studentId,
}: EditMarkModalProps) {
  const updateMark = useUpdateMark();
  const [subjectValue, setSubjectValue] = useState("");

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
  });

  useEffect(() => {
    if (mark) {
      setSubjectValue(mark.subject);
      reset({
        subject: mark.subject,
        marks: mark.marks.toString(),
        totalMarks: mark.totalMarks.toString(),
      });
    }
  }, [mark, reset]);

  const onSubmit = async (data: FormValues) => {
    if (!mark || !studentId) return;
    try {
      await updateMark.mutateAsync({
        id: mark.id,
        studentId,
        subject: data.subject,
        marks: BigInt(data.marks),
        totalMarks: BigInt(data.totalMarks),
      });
      toast.success("Mark updated successfully");
      onOpenChange(false);
    } catch {
      toast.error("Failed to update mark");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[480px]" data-ocid="edit_mark.dialog">
        <DialogHeader>
          <DialogTitle className="font-display text-lg">Edit Mark</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 mt-2">
          <div className="space-y-1.5">
            <Label>Subject</Label>
            <Select
              value={subjectValue}
              onValueChange={(v) => {
                setSubjectValue(v);
                setValue("subject", v, { shouldValidate: true });
              }}
            >
              <SelectTrigger data-ocid="edit_mark.subject.select">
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
                data-ocid="edit_mark.subject.field_error"
              >
                {errors.subject.message}
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="edit-marks">Marks Obtained</Label>
              <Input
                id="edit-marks"
                type="number"
                min="0"
                data-ocid="edit_mark.marks.input"
                {...register("marks")}
              />
              {errors.marks && (
                <p
                  className="text-xs text-destructive"
                  data-ocid="edit_mark.marks.field_error"
                >
                  {errors.marks.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="edit-total">Total Marks</Label>
              <Input
                id="edit-total"
                type="number"
                min="1"
                data-ocid="edit_mark.total_marks.input"
                {...register("totalMarks")}
              />
              {errors.totalMarks && (
                <p
                  className="text-xs text-destructive"
                  data-ocid="edit_mark.total_marks.field_error"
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
              onClick={() => onOpenChange(false)}
              data-ocid="edit_mark.cancel_button"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting || updateMark.isPending}
              data-ocid="edit_mark.submit_button"
            >
              {updateMark.isPending ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
