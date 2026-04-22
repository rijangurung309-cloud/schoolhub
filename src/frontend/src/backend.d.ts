import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export type Timestamp = bigint;
export interface TransformationOutput {
    status: bigint;
    body: Uint8Array;
    headers: Array<http_header>;
}
export type CommentId = bigint;
export interface AttendanceSummary {
    presentDays: bigint;
    totalDays: bigint;
    absentDays: bigint;
    presentPercent: bigint;
    leaveDays: bigint;
}
export type AttendanceId = bigint;
export type StudentId = bigint;
export interface http_header {
    value: string;
    name: string;
}
export interface http_request_result {
    status: bigint;
    body: Uint8Array;
    headers: Array<http_header>;
}
export type UserId = Principal;
export type MarkId = bigint;
export interface AIComment {
    id: CommentId;
    studentId: StudentId;
    generatedAt: Timestamp;
    comment: string;
}
export interface TransformationInput {
    context: Uint8Array;
    response: http_request_result;
}
export interface Mark {
    id: MarkId;
    marks: bigint;
    totalMarks: bigint;
    studentId: StudentId;
    subject: string;
    dateRecorded: Timestamp;
    recordedBy: UserId;
    grade: Grade;
}
export interface AttendanceRecord {
    id: AttendanceId;
    status: AttendanceStatus;
    studentId: StudentId;
    date: Timestamp;
    markedBy: UserId;
}
export interface UserProfile {
    name: string;
    role: SchoolRole;
}
export interface Student {
    id: StudentId;
    name: string;
    createdAt: Timestamp;
    section: string;
    enrollmentStatus: EnrollmentStatus;
    email: string;
    rollNumber: string;
    className: string;
}
export enum AttendanceStatus {
    present = "present",
    leave = "leave",
    absent = "absent"
}
export enum EnrollmentStatus {
    active = "active",
    inactive = "inactive"
}
export enum Grade {
    A = "A",
    B = "B",
    C = "C",
    D = "D",
    F = "F"
}
export enum SchoolRole {
    admin = "admin",
    teacher = "teacher",
    student = "student",
    parent = "parent"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addMark(studentId: StudentId, subject: string, marks: bigint, totalMarks: bigint): Promise<Mark>;
    addStudent(name: string, rollNumber: string, email: string, className: string, section: string): Promise<Student>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    deleteMark(id: MarkId): Promise<boolean>;
    deleteStudent(id: StudentId): Promise<boolean>;
    filterStudents(className: string | null, section: string | null): Promise<Array<Student>>;
    generateAIComment(studentId: StudentId): Promise<AIComment>;
    getAttendanceByStudent(studentId: StudentId): Promise<Array<AttendanceRecord>>;
    getAttendanceSummary(studentId: StudentId): Promise<AttendanceSummary>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getLatestAIComment(studentId: StudentId): Promise<AIComment | null>;
    getStudent(id: StudentId): Promise<Student | null>;
    getStudentStats(): Promise<{
        totalClasses: bigint;
        averageAttendance: bigint;
        totalStudents: bigint;
        averageMarks: bigint;
    }>;
    getUserProfile(user: UserId): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    listMarksByStudent(studentId: StudentId): Promise<Array<Mark>>;
    listStudents(): Promise<Array<Student>>;
    listStudentsWithSummary(): Promise<Array<{
        latestGrade?: Grade;
        student: Student;
        attendanceSummary: AttendanceSummary;
    }>>;
    markAttendance(studentId: StudentId, date: Timestamp, status: AttendanceStatus): Promise<AttendanceRecord>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    transform(input: TransformationInput): Promise<TransformationOutput>;
    updateMark(id: MarkId, subject: string, marks: bigint, totalMarks: bigint): Promise<boolean>;
    updateStudent(id: StudentId, name: string, rollNumber: string, email: string, className: string, section: string, enrollmentStatus: EnrollmentStatus): Promise<boolean>;
}
