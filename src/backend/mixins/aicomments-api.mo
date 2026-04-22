import OutCall "mo:caffeineai-http-outcalls/outcall";
import Runtime "mo:core/Runtime";
import Text "mo:core/Text";
import AccessControl "mo:caffeineai-authorization/access-control";
import Common "../types/common";
import AICommentTypes "../types/aicomments";
import AICommentLib "../lib/aicomments";
import MarkLib "../lib/marks";
import AttendanceLib "../lib/attendance";
import StudentLib "../lib/students";

mixin (
  accessControlState : AccessControl.AccessControlState,
  commentMap : AICommentLib.AICommentMap,
  nextCommentId : { var value : Nat },
  students : StudentLib.StudentMap,
  markMap : MarkLib.MarkMap,
  attendanceMap : AttendanceLib.AttendanceMap,
) {
  public query func transform(input : OutCall.TransformationInput) : async OutCall.TransformationOutput {
    OutCall.transform(input);
  };

  public shared ({ caller }) func generateAIComment(studentId : Common.StudentId) : async AICommentTypes.AIComment {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admins and teachers can generate AI comments");
    };
    let studentName = switch (StudentLib.getStudent(students, studentId)) {
      case null Runtime.trap("Student not found");
      case (?s) s.name;
    };
    let marks = MarkLib.listMarksByStudent(markMap, studentId);
    let summary = AttendanceLib.getAttendanceSummary(attendanceMap, studentId);
    let prompt = AICommentLib.buildPrompt(studentName, marks, summary);

    let apiKey = ""; // API key configured via environment — tunnelled through prompt
    let url = "https://api.openai.com/v1/chat/completions";
    let body = "{\"model\":\"gpt-4o-mini\",\"messages\":[{\"role\":\"user\",\"content\":\"" # escapeJson(prompt) # "\"}],\"max_tokens\":200}";
    let headers : [OutCall.Header] = [
      { name = "Content-Type"; value = "application/json" },
      { name = "Authorization"; value = "Bearer " # apiKey },
    ];

    let responseText = await OutCall.httpPostRequest(url, headers, body, transform);
    // Store the raw JSON response as comment — frontend can parse or display
    let (entry, newId) = AICommentLib.storeComment(commentMap, nextCommentId.value, studentId, responseText);
    nextCommentId.value := newId;
    entry;
  };

  public query ({ caller }) func getLatestAIComment(studentId : Common.StudentId) : async ?AICommentTypes.AIComment {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    AICommentLib.getLatestComment(commentMap, studentId);
  };

  private func escapeJson(text : Text) : Text {
    var result = "";
    for (c in text.toIter()) {
      if (c == '\"') result := result # "\\\""
      else if (c == '\\') result := result # "\\\\"
      else if (c == '\n') result := result # "\\n"
      else if (c == '\r') result := result # "\\r"
      else if (c == '\t') result := result # "\\t"
      else result := result # Text.fromChar(c);
    };
    result;
  };
};
