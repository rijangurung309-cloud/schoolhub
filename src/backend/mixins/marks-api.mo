import Runtime "mo:core/Runtime";
import AccessControl "mo:caffeineai-authorization/access-control";
import Common "../types/common";
import MarkTypes "../types/marks";
import MarkLib "../lib/marks";

mixin (
  accessControlState : AccessControl.AccessControlState,
  markMap : MarkLib.MarkMap,
  nextMarkId : { var value : Nat },
) {
  public shared ({ caller }) func addMark(
    studentId : Common.StudentId,
    subject : Text,
    marks : Nat,
    totalMarks : Nat,
  ) : async MarkTypes.Mark {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admins and teachers can add marks");
    };
    let (mark, newId) = MarkLib.addMark(markMap, nextMarkId.value, studentId, subject, marks, totalMarks, caller);
    nextMarkId.value := newId;
    mark;
  };

  public shared ({ caller }) func updateMark(
    id : Common.MarkId,
    subject : Text,
    marks : Nat,
    totalMarks : Nat,
  ) : async Bool {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admins and teachers can update marks");
    };
    MarkLib.updateMark(markMap, id, subject, marks, totalMarks);
  };

  public shared ({ caller }) func deleteMark(id : Common.MarkId) : async Bool {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admins and teachers can delete marks");
    };
    MarkLib.deleteMark(markMap, id);
  };

  public query ({ caller }) func listMarksByStudent(studentId : Common.StudentId) : async [MarkTypes.Mark] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    MarkLib.listMarksByStudent(markMap, studentId);
  };
};
