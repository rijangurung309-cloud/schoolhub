import Map "mo:core/Map";
import Principal "mo:core/Principal";
import Common "../types/common";
import ProfileTypes "../types/profiles";

module {
  public type ProfileMap = Map.Map<Common.UserId, ProfileTypes.UserProfile>;

  public func getProfile(profiles : ProfileMap, userId : Common.UserId) : ?ProfileTypes.UserProfile {
    profiles.get(userId);
  };

  public func saveProfile(profiles : ProfileMap, userId : Common.UserId, profile : ProfileTypes.UserProfile) : () {
    profiles.add(userId, profile);
  };

  public func getRole(profiles : ProfileMap, userId : Common.UserId) : ProfileTypes.SchoolRole {
    switch (profiles.get(userId)) {
      case (?p) p.role;
      case null #student;
    };
  };
};
