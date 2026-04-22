import Map "mo:core/Map";
import Runtime "mo:core/Runtime";
import AccessControl "mo:caffeineai-authorization/access-control";
import Common "../types/common";
import StudentTypes "../types/students";
import StudentLib "../lib/students";

mixin (
  accessControlState : AccessControl.AccessControlState,
  students : StudentLib.StudentMap,
  nextStudentId : { var value : Nat },
) {
  public shared ({ caller }) func addStudent(
    name : Text,
    rollNumber : Text,
    email : Text,
    className : Text,
    section : Text,
  ) : async StudentTypes.Student {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admins and teachers can add students");
    };
    let (student, newId) = StudentLib.addStudent(students, nextStudentId.value, name, rollNumber, email, className, section);
    nextStudentId.value := newId;
    student;
  };

  public query ({ caller }) func getStudent(id : Common.StudentId) : async ?StudentTypes.Student {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    StudentLib.getStudent(students, id);
  };

  public shared ({ caller }) func updateStudent(
    id : Common.StudentId,
    name : Text,
    rollNumber : Text,
    email : Text,
    className : Text,
    section : Text,
    enrollmentStatus : StudentTypes.EnrollmentStatus,
  ) : async Bool {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admins and teachers can update students");
    };
    StudentLib.updateStudent(students, id, name, rollNumber, email, className, section, enrollmentStatus);
  };

  public shared ({ caller }) func deleteStudent(id : Common.StudentId) : async Bool {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admins can delete students");
    };
    StudentLib.deleteStudent(students, id);
  };

  public query ({ caller }) func listStudents() : async [StudentTypes.Student] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    StudentLib.listStudents(students);
  };

  public query ({ caller }) func filterStudents(className : ?Text, section : ?Text) : async [StudentTypes.Student] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    StudentLib.filterStudents(students, className, section);
  };
};
