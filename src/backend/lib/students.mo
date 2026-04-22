import Map "mo:core/Map";
import List "mo:core/List";
import Time "mo:core/Time";
import Common "../types/common";
import StudentTypes "../types/students";

module {
  public type StudentMap = Map.Map<Common.StudentId, StudentTypes.Student>;

  public func addStudent(
    students : StudentMap,
    nextId : Nat,
    name : Text,
    rollNumber : Text,
    email : Text,
    className : Text,
    section : Text,
  ) : (StudentTypes.Student, Nat) {
    let student : StudentTypes.Student = {
      id = nextId;
      name;
      rollNumber;
      email;
      className;
      section;
      enrollmentStatus = #active;
      createdAt = Time.now();
    };
    students.add(nextId, student);
    (student, nextId + 1);
  };

  public func getStudent(students : StudentMap, id : Common.StudentId) : ?StudentTypes.Student {
    students.get(id);
  };

  public func updateStudent(
    students : StudentMap,
    id : Common.StudentId,
    name : Text,
    rollNumber : Text,
    email : Text,
    className : Text,
    section : Text,
    enrollmentStatus : StudentTypes.EnrollmentStatus,
  ) : Bool {
    switch (students.get(id)) {
      case null false;
      case (?existing) {
        students.add(id, { existing with name; rollNumber; email; className; section; enrollmentStatus });
        true;
      };
    };
  };

  public func deleteStudent(students : StudentMap, id : Common.StudentId) : Bool {
    switch (students.get(id)) {
      case null false;
      case (?_) {
        students.remove(id);
        true;
      };
    };
  };

  public func listStudents(students : StudentMap) : [StudentTypes.Student] {
    let result = List.empty<StudentTypes.Student>();
    for ((_, student) in students.entries()) {
      result.add(student);
    };
    result.toArray();
  };

  public func filterStudents(students : StudentMap, className : ?Text, section : ?Text) : [StudentTypes.Student] {
    let result = List.empty<StudentTypes.Student>();
    for ((_, student) in students.entries()) {
      let classMatch = switch (className) {
        case null true;
        case (?c) student.className == c;
      };
      let sectionMatch = switch (section) {
        case null true;
        case (?s) student.section == s;
      };
      if (classMatch and sectionMatch) {
        result.add(student);
      };
    };
    result.toArray();
  };
};
