import Common "common";

module {
  public type EnrollmentStatus = { #active; #inactive };

  public type Student = {
    id : Common.StudentId;
    name : Text;
    rollNumber : Text;
    email : Text;
    className : Text;
    section : Text;
    enrollmentStatus : EnrollmentStatus;
    createdAt : Common.Timestamp;
  };
};
