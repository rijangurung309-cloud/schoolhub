module {
  public type SchoolRole = { #admin; #teacher; #student; #parent };

  public type UserProfile = {
    name : Text;
    role : SchoolRole;
  };
};
