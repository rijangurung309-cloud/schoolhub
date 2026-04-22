import Map "mo:core/Map";
import List "mo:core/List";
import Time "mo:core/Time";
import Common "../types/common";
import MarkTypes "../types/marks";

module {
  public type MarkMap = Map.Map<Common.MarkId, MarkTypes.Mark>;

  public func calculateGrade(marks : Nat, totalMarks : Nat) : MarkTypes.Grade {
    if (totalMarks == 0) return #F;
    let percent = (marks * 100) / totalMarks;
    if (percent >= 90) #A
    else if (percent >= 80) #B
    else if (percent >= 70) #C
    else if (percent >= 60) #D
    else #F;
  };

  public func addMark(
    markMap : MarkMap,
    nextId : Nat,
    studentId : Common.StudentId,
    subject : Text,
    marks : Nat,
    totalMarks : Nat,
    recordedBy : Common.UserId,
  ) : (MarkTypes.Mark, Nat) {
    let grade = calculateGrade(marks, totalMarks);
    let mark : MarkTypes.Mark = {
      id = nextId;
      studentId;
      subject;
      marks;
      totalMarks;
      grade;
      dateRecorded = Time.now();
      recordedBy;
    };
    markMap.add(nextId, mark);
    (mark, nextId + 1);
  };

  public func getMark(markMap : MarkMap, id : Common.MarkId) : ?MarkTypes.Mark {
    markMap.get(id);
  };

  public func updateMark(
    markMap : MarkMap,
    id : Common.MarkId,
    subject : Text,
    marks : Nat,
    totalMarks : Nat,
  ) : Bool {
    switch (markMap.get(id)) {
      case null false;
      case (?existing) {
        let grade = calculateGrade(marks, totalMarks);
        markMap.add(id, { existing with subject; marks; totalMarks; grade });
        true;
      };
    };
  };

  public func deleteMark(markMap : MarkMap, id : Common.MarkId) : Bool {
    switch (markMap.get(id)) {
      case null false;
      case (?_) {
        markMap.remove(id);
        true;
      };
    };
  };

  public func listMarksByStudent(markMap : MarkMap, studentId : Common.StudentId) : [MarkTypes.Mark] {
    let result = List.empty<MarkTypes.Mark>();
    for ((_, mark) in markMap.entries()) {
      if (mark.studentId == studentId) {
        result.add(mark);
      };
    };
    result.toArray();
  };
};
