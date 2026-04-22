export {
  AttendanceStatus,
  EnrollmentStatus,
  Grade,
  SchoolRole,
  UserRole,
} from "../backend.d";
export type {
  AIComment,
  AttendanceRecord,
  AttendanceSummary,
  Mark,
  Student,
  UserProfile,
  StudentId,
  MarkId,
  AttendanceId,
  CommentId,
  Timestamp,
  UserId,
} from "../backend.d";

export type AppRole = "admin" | "teacher" | "student" | "parent";

export interface NavItem {
  label: string;
  path: string;
  icon: string;
}
