import Common "common";

module {
  public type AttendanceStatus = { #present; #absent; #leave };

  public type AttendanceRecord = {
    id : Common.AttendanceId;
    studentId : Common.StudentId;
    date : Common.Timestamp;
    status : AttendanceStatus;
    markedBy : Common.UserId;
  };

  public type AttendanceSummary = {
    totalDays : Nat;
    presentDays : Nat;
    absentDays : Nat;
    leaveDays : Nat;
    presentPercent : Nat;
  };
};
