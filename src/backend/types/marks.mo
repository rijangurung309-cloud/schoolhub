import Common "common";

module {
  public type Grade = { #A; #B; #C; #D; #F };

  public type Mark = {
    id : Common.MarkId;
    studentId : Common.StudentId;
    subject : Text;
    marks : Nat;
    totalMarks : Nat;
    grade : Grade;
    dateRecorded : Common.Timestamp;
    recordedBy : Common.UserId;
  };
};
