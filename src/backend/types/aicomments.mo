import Common "common";

module {
  public type AIComment = {
    id : Common.CommentId;
    studentId : Common.StudentId;
    comment : Text;
    generatedAt : Common.Timestamp;
  };
};
