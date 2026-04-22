import Map "mo:core/Map";
import List "mo:core/List";
import Time "mo:core/Time";
import Common "../types/common";
import AICommentTypes "../types/aicomments";
import MarkTypes "../types/marks";
import AttendanceTypes "../types/attendance";

module {
  public type AICommentMap = Map.Map<Common.CommentId, AICommentTypes.AIComment>;

  public func storeComment(
    commentMap : AICommentMap,
    nextId : Nat,
    studentId : Common.StudentId,
    comment : Text,
  ) : (AICommentTypes.AIComment, Nat) {
    let entry : AICommentTypes.AIComment = {
      id = nextId;
      studentId;
      comment;
      generatedAt = Time.now();
    };
    commentMap.add(nextId, entry);
    (entry, nextId + 1);
  };

  public func getLatestComment(commentMap : AICommentMap, studentId : Common.StudentId) : ?AICommentTypes.AIComment {
    var latest : ?AICommentTypes.AIComment = null;
    for ((_, c) in commentMap.entries()) {
      if (c.studentId == studentId) {
        switch (latest) {
          case null { latest := ?c };
          case (?prev) {
            if (c.generatedAt > prev.generatedAt) {
              latest := ?c;
            };
          };
        };
      };
    };
    latest;
  };

  public func buildPrompt(
    studentName : Text,
    marks : [MarkTypes.Mark],
    summary : AttendanceTypes.AttendanceSummary,
  ) : Text {
    var subjectLines = "";
    for (m in marks.vals()) {
      subjectLines := subjectLines # m.subject # ": " # m.marks.toText() # "/" # m.totalMarks.toText() # ", ";
    };
    "Generate a concise academic performance comment (2-3 sentences) for student " # studentName
    # ". Subjects and marks: " # subjectLines
    # "Attendance: " # summary.presentDays.toText() # "/" # summary.totalDays.toText() # " days present ("
    # summary.presentPercent.toText() # "%). Be encouraging and specific. Return only the comment text.";
  };
};
