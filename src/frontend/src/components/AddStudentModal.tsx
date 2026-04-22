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
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { useAddStudent } from "../hooks/useQueries";

const schema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  rollNumber: z.string().min(1, "Roll number is required"),
  email: z.string().email("Invalid email address"),
  className: z.string().min(1, "Class is required"),
  section: z.string().min(1, "Section is required"),
});

type FormValues = z.infer<typeof schema>;

interface AddStudentModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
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

export function AddStudentModal({ open, onOpenChange }: AddStudentModalProps) {
  const addStudent = useAddStudent();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
  });

  const className = watch("className");
  const section = watch("section");

  const onSubmit = async (data: FormValues) => {
    try {
      await addStudent.mutateAsync(data);
      toast.success("Student added successfully");
      reset();
      onOpenChange(false);
    } catch {
      toast.error("Failed to add student");
    }
  };

  const handleClose = () => {
    reset();
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent
        className="sm:max-w-[500px]"
        data-ocid="add_student.dialog"
      >
        <DialogHeader>
          <DialogTitle className="font-display text-lg">
            Add New Student
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 mt-2">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2 space-y-1.5">
              <Label htmlFor="name">Full Name</Label>
              <Input
                id="name"
                placeholder="e.g. Emma Johnson"
                data-ocid="add_student.name.input"
                {...register("name")}
              />
              {errors.name && (
                <p
                  className="text-xs text-destructive"
                  data-ocid="add_student.name.field_error"
                >
                  {errors.name.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="rollNumber">Roll Number</Label>
              <Input
                id="rollNumber"
                placeholder="e.g. 2024001"
                data-ocid="add_student.roll_number.input"
                {...register("rollNumber")}
              />
              {errors.rollNumber && (
                <p
                  className="text-xs text-destructive"
                  data-ocid="add_student.roll_number.field_error"
                >
                  {errors.rollNumber.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="student@school.edu"
                data-ocid="add_student.email.input"
                {...register("email")}
              />
              {errors.email && (
                <p
                  className="text-xs text-destructive"
                  data-ocid="add_student.email.field_error"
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
                <SelectTrigger data-ocid="add_student.class.select">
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
                <p
                  className="text-xs text-destructive"
                  data-ocid="add_student.class.field_error"
                >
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
                <SelectTrigger data-ocid="add_student.section.select">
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
                <p
                  className="text-xs text-destructive"
                  data-ocid="add_student.section.field_error"
                >
                  {errors.section.message}
                </p>
              )}
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              data-ocid="add_student.cancel_button"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting || addStudent.isPending}
              data-ocid="add_student.submit_button"
            >
              {addStudent.isPending ? "Adding..." : "Add Student"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
