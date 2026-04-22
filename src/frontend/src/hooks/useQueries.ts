import { useActor } from "@caffeineai/core-infrastructure";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createActor } from "../backend";
import type {
  AIComment,
  AttendanceRecord,
  AttendanceSummary,
  Mark,
  MarkId,
  Student,
  StudentId,
} from "../types";
import type { AttendanceStatus, EnrollmentStatus } from "../types";

// ── Students ──────────────────────────────────────────────────────────────────

export function useListStudents() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<Student[]>({
    queryKey: ["students"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listStudents();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useFilterStudents(
  className: string | null,
  section: string | null,
) {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<Student[]>({
    queryKey: ["students", "filter", className, section],
    queryFn: async () => {
      if (!actor) return [];
      return actor.filterStudents(className, section);
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetStudent(id: StudentId | null) {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<Student | null>({
    queryKey: ["student", id?.toString()],
    queryFn: async () => {
      if (!actor || id === null) return null;
      return actor.getStudent(id);
    },
    enabled: !!actor && !isFetching && id !== null,
  });
}

export function useAddStudent() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation<
    Student,
    Error,
    {
      name: string;
      rollNumber: string;
      email: string;
      className: string;
      section: string;
    }
  >({
    mutationFn: async (data) => {
      if (!actor) throw new Error("Actor not available");
      return actor.addStudent(
        data.name,
        data.rollNumber,
        data.email,
        data.className,
        data.section,
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["students"] });
    },
  });
}

export function useUpdateStudent() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation<
    boolean,
    Error,
    {
      id: StudentId;
      name: string;
      rollNumber: string;
      email: string;
      className: string;
      section: string;
      enrollmentStatus: EnrollmentStatus;
    }
  >({
    mutationFn: async (data) => {
      if (!actor) throw new Error("Actor not available");
      return actor.updateStudent(
        data.id,
        data.name,
        data.rollNumber,
        data.email,
        data.className,
        data.section,
        data.enrollmentStatus,
      );
    },
    onSuccess: (_data, vars) => {
      queryClient.invalidateQueries({ queryKey: ["students"] });
      queryClient.invalidateQueries({
        queryKey: ["student", vars.id.toString()],
      });
    },
  });
}

export function useDeleteStudent() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation<boolean, Error, StudentId>({
    mutationFn: async (id) => {
      if (!actor) throw new Error("Actor not available");
      return actor.deleteStudent(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["students"] });
    },
  });
}

export function useListStudentsWithSummary() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<
    Array<{
      latestGrade?: string;
      student: Student;
      attendanceSummary: AttendanceSummary;
    }>
  >({
    queryKey: ["studentsWithSummary"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listStudentsWithSummary();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetStudentStats() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<{
    totalClasses: bigint;
    averageAttendance: bigint;
    totalStudents: bigint;
    averageMarks: bigint;
  }>({
    queryKey: ["studentStats"],
    queryFn: async () => {
      if (!actor) throw new Error("Actor not available");
      return actor.getStudentStats();
    },
    enabled: !!actor && !isFetching,
  });
}

// ── Marks ─────────────────────────────────────────────────────────────────────

export function useListMarksByStudent(studentId: StudentId | null) {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<Mark[]>({
    queryKey: ["marks", studentId?.toString()],
    queryFn: async () => {
      if (!actor || studentId === null) return [];
      return actor.listMarksByStudent(studentId);
    },
    enabled: !!actor && !isFetching && studentId !== null,
  });
}

export function useAddMark() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation<
    Mark,
    Error,
    {
      studentId: StudentId;
      subject: string;
      marks: bigint;
      totalMarks: bigint;
    }
  >({
    mutationFn: async (data) => {
      if (!actor) throw new Error("Actor not available");
      return actor.addMark(
        data.studentId,
        data.subject,
        data.marks,
        data.totalMarks,
      );
    },
    onSuccess: (_data, vars) => {
      queryClient.invalidateQueries({
        queryKey: ["marks", vars.studentId.toString()],
      });
      queryClient.invalidateQueries({ queryKey: ["studentsWithSummary"] });
    },
  });
}

export function useUpdateMark() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation<
    boolean,
    Error,
    {
      id: MarkId;
      studentId: StudentId;
      subject: string;
      marks: bigint;
      totalMarks: bigint;
    }
  >({
    mutationFn: async (data) => {
      if (!actor) throw new Error("Actor not available");
      return actor.updateMark(
        data.id,
        data.subject,
        data.marks,
        data.totalMarks,
      );
    },
    onSuccess: (_data, vars) => {
      queryClient.invalidateQueries({
        queryKey: ["marks", vars.studentId.toString()],
      });
    },
  });
}

export function useDeleteMark() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation<boolean, Error, { id: MarkId; studentId: StudentId }>({
    mutationFn: async ({ id }) => {
      if (!actor) throw new Error("Actor not available");
      return actor.deleteMark(id);
    },
    onSuccess: (_data, vars) => {
      queryClient.invalidateQueries({
        queryKey: ["marks", vars.studentId.toString()],
      });
    },
  });
}

// ── Attendance ────────────────────────────────────────────────────────────────

export function useGetAttendanceByStudent(studentId: StudentId | null) {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<AttendanceRecord[]>({
    queryKey: ["attendance", studentId?.toString()],
    queryFn: async () => {
      if (!actor || studentId === null) return [];
      return actor.getAttendanceByStudent(studentId);
    },
    enabled: !!actor && !isFetching && studentId !== null,
  });
}

export function useGetAttendanceSummary(studentId: StudentId | null) {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<AttendanceSummary | null>({
    queryKey: ["attendanceSummary", studentId?.toString()],
    queryFn: async () => {
      if (!actor || studentId === null) return null;
      return actor.getAttendanceSummary(studentId);
    },
    enabled: !!actor && !isFetching && studentId !== null,
  });
}

export function useMarkAttendance() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation<
    AttendanceRecord,
    Error,
    { studentId: StudentId; date: bigint; status: AttendanceStatus }
  >({
    mutationFn: async (data) => {
      if (!actor) throw new Error("Actor not available");
      return actor.markAttendance(data.studentId, data.date, data.status);
    },
    onSuccess: (_data, vars) => {
      queryClient.invalidateQueries({
        queryKey: ["attendance", vars.studentId.toString()],
      });
      queryClient.invalidateQueries({
        queryKey: ["attendanceSummary", vars.studentId.toString()],
      });
    },
  });
}

// ── AI Comments ───────────────────────────────────────────────────────────────

export function useGetLatestAIComment(studentId: StudentId | null) {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<AIComment | null>({
    queryKey: ["aiComment", studentId?.toString()],
    queryFn: async () => {
      if (!actor || studentId === null) return null;
      return actor.getLatestAIComment(studentId);
    },
    enabled: !!actor && !isFetching && studentId !== null,
  });
}

export function useGenerateAIComment() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation<AIComment, Error, StudentId>({
    mutationFn: async (studentId) => {
      if (!actor) throw new Error("Actor not available");
      return actor.generateAIComment(studentId);
    },
    onSuccess: (_data, studentId) => {
      queryClient.invalidateQueries({
        queryKey: ["aiComment", studentId.toString()],
      });
    },
  });
}
