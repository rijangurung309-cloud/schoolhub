import Map "mo:core/Map";
import List "mo:core/List";
import Common "../types/common";
import AttendanceTypes "../types/attendance";

module {
  public type AttendanceMap = Map.Map<Common.AttendanceId, AttendanceTypes.AttendanceRecord>;

  public func markAttendance(
    attendanceMap : AttendanceMap,
    nextId : Nat,
    studentId : Common.StudentId,
    date : Common.Timestamp,
    status : AttendanceTypes.AttendanceStatus,
    markedBy : Common.UserId,
  ) : (AttendanceTypes.AttendanceRecord, Nat) {
    let record : AttendanceTypes.AttendanceRecord = {
      id = nextId;
      studentId;
      date;
      status;
      markedBy;
    };
    attendanceMap.add(nextId, record);
    (record, nextId + 1);
  };

  public func getAttendanceByStudent(attendanceMap : AttendanceMap, studentId : Common.StudentId) : [AttendanceTypes.AttendanceRecord] {
    let result = List.empty<AttendanceTypes.AttendanceRecord>();
    for ((_, record) in attendanceMap.entries()) {
      if (record.studentId == studentId) {
        result.add(record);
      };
    };
    result.toArray();
  };

  public func getAttendanceSummary(attendanceMap : AttendanceMap, studentId : Common.StudentId) : AttendanceTypes.AttendanceSummary {
    var totalDays : Nat = 0;
    var presentDays : Nat = 0;
    var absentDays : Nat = 0;
    var leaveDays : Nat = 0;

    for ((_, record) in attendanceMap.entries()) {
      if (record.studentId == studentId) {
        totalDays += 1;
        switch (record.status) {
          case (#present) presentDays += 1;
          case (#absent) absentDays += 1;
          case (#leave) leaveDays += 1;
        };
      };
    };

    let presentPercent : Nat = if (totalDays == 0) 0 else (presentDays * 100) / totalDays;

    {
      totalDays;
      presentDays;
      absentDays;
      leaveDays;
      presentPercent;
    };
  };
};
