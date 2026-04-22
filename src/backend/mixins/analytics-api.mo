import List "mo:core/List";
import Runtime "mo:core/Runtime";
import AccessControl "mo:caffeineai-authorization/access-control";
import StudentTypes "../types/students";
import MarkTypes "../types/marks";
import AttendanceTypes "../types/attendance";
import AICommentTypes "../types/aicomments";
import StudentLib "../lib/students";
import MarkLib "../lib/marks";
import AttendanceLib "../lib/attendance";
import AICommentLib "../lib/aicomments";

mixin (
  accessControlState : AccessControl.AccessControlState,
  students : StudentLib.StudentMap,
  markMap : MarkLib.MarkMap,
  attendanceMap : AttendanceLib.AttendanceMap,
  commentMap : AICommentLib.AICommentMap,
) {
  public query ({ caller }) func getStudentStats() : async {
    totalStudents : Nat;
    averageMarks : Nat;
    averageAttendance : Nat;
    totalClasses : Nat;
  } {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    let allStudents = StudentLib.listStudents(students);
    let totalStudents = allStudents.size();

    var totalMarkSum : Nat = 0;
    var totalMarkCount : Nat = 0;
    var totalAttendanceSum : Nat = 0;
    var totalAttendanceCount : Nat = 0;
    var totalClasses : Nat = 0;

    for ((_, m) in markMap.entries()) {
      if (m.totalMarks > 0) {
        totalMarkSum += (m.marks * 100) / m.totalMarks;
        totalMarkCount += 1;
      };
    };

    for (s in allStudents.vals()) {
      let summary = AttendanceLib.getAttendanceSummary(attendanceMap, s.id);
      totalAttendanceSum += summary.presentPercent;
      totalAttendanceCount += 1;
      if (summary.totalDays > totalClasses) {
        totalClasses := summary.totalDays;
      };
    };

    let averageMarks = if (totalMarkCount == 0) 0 else totalMarkSum / totalMarkCount;
    let averageAttendance = if (totalAttendanceCount == 0) 0 else totalAttendanceSum / totalAttendanceCount;

    {
      totalStudents;
      averageMarks;
      averageAttendance;
      totalClasses;
    };
  };

  public query ({ caller }) func listStudentsWithSummary() : async [{
    student : StudentTypes.Student;
    latestGrade : ?MarkTypes.Grade;
    attendanceSummary : AttendanceTypes.AttendanceSummary;
  }] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    let allStudents = StudentLib.listStudents(students);
    let result = List.empty<{
      student : StudentTypes.Student;
      latestGrade : ?MarkTypes.Grade;
      attendanceSummary : AttendanceTypes.AttendanceSummary;
    }>();

    for (s in allStudents.vals()) {
      let studentMarks = MarkLib.listMarksByStudent(markMap, s.id);
      let latestGrade : ?MarkTypes.Grade = if (studentMarks.size() == 0) null else ?studentMarks[studentMarks.size() - 1].grade;
      let summary = AttendanceLib.getAttendanceSummary(attendanceMap, s.id);
      result.add({
        student = s;
        latestGrade;
        attendanceSummary = summary;
      });
    };

    result.toArray();
  };
};
