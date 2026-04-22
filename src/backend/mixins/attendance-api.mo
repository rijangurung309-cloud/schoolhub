import Runtime "mo:core/Runtime";
import AccessControl "mo:caffeineai-authorization/access-control";
import Common "../types/common";
import AttendanceTypes "../types/attendance";
import AttendanceLib "../lib/attendance";

mixin (
  accessControlState : AccessControl.AccessControlState,
  attendanceMap : AttendanceLib.AttendanceMap,
  nextAttendanceId : { var value : Nat },
) {
  public shared ({ caller }) func markAttendance(
    studentId : Common.StudentId,
    date : Common.Timestamp,
    status : AttendanceTypes.AttendanceStatus,
  ) : async AttendanceTypes.AttendanceRecord {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admins and teachers can mark attendance");
    };
    let (record, newId) = AttendanceLib.markAttendance(attendanceMap, nextAttendanceId.value, studentId, date, status, caller);
    nextAttendanceId.value := newId;
    record;
  };

  public query ({ caller }) func getAttendanceByStudent(studentId : Common.StudentId) : async [AttendanceTypes.AttendanceRecord] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    AttendanceLib.getAttendanceByStudent(attendanceMap, studentId);
  };

  public query ({ caller }) func getAttendanceSummary(studentId : Common.StudentId) : async AttendanceTypes.AttendanceSummary {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    AttendanceLib.getAttendanceSummary(attendanceMap, studentId);
  };
};
