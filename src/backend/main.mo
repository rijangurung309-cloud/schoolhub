import Map "mo:core/Map";
import Principal "mo:core/Principal";
import AccessControl "mo:caffeineai-authorization/access-control";
import MixinAuthorization "mo:caffeineai-authorization/MixinAuthorization";
import StudentTypes "types/students";
import MarkTypes "types/marks";
import AttendanceTypes "types/attendance";
import AICommentTypes "types/aicomments";
import ProfileTypes "types/profiles";
import StudentsMixin "mixins/students-api";
import MarksMixin "mixins/marks-api";
import AttendanceMixin "mixins/attendance-api";
import AICommentsMixin "mixins/aicomments-api";
import ProfileMixin "mixins/profile-api";
import AnalyticsMixin "mixins/analytics-api";

actor {
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  let userProfiles = Map.empty<Principal, ProfileTypes.UserProfile>();
  let students = Map.empty<Nat, StudentTypes.Student>();
  let markMap = Map.empty<Nat, MarkTypes.Mark>();
  let attendanceMap = Map.empty<Nat, AttendanceTypes.AttendanceRecord>();
  let commentMap = Map.empty<Nat, AICommentTypes.AIComment>();

  let nextStudentId = { var value : Nat = 0 };
  let nextMarkId = { var value : Nat = 0 };
  let nextAttendanceId = { var value : Nat = 0 };
  let nextCommentId = { var value : Nat = 0 };

  include ProfileMixin(accessControlState, userProfiles);
  include StudentsMixin(accessControlState, students, nextStudentId);
  include MarksMixin(accessControlState, markMap, nextMarkId);
  include AttendanceMixin(accessControlState, attendanceMap, nextAttendanceId);
  include AICommentsMixin(accessControlState, commentMap, nextCommentId, students, markMap, attendanceMap);
  include AnalyticsMixin(accessControlState, students, markMap, attendanceMap, commentMap);
};
