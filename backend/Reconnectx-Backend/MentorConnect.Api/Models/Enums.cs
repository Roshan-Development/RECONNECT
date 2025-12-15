// Models/Enums.cs
namespace MentorConnect.Api.Models;

public enum UserRole
{
    Mentee = 0,
    Mentor = 1,
    Admin = 2
}

public enum UserStatus
{
    Pending = 0,
    Active = 1,
    Rejected = 2
}

public enum SlotStatus
{
    Available = 0,
    Booked = 1,
    Cancelled = 2
}

public enum BookingStatus
{
    Upcoming = 0,
    Completed = 1,
    Cancelled = 2
}

public enum AdminActionType
{
    ApproveMentor = 0,
    RejectMentor = 1
}

public enum FeedbackAuthorRole
{
    Mentee = 0,
    Mentor = 1
}

// Legacy enum - used by AIMentorDtos for older AI Mentor features (hints, code analysis)
public enum DifficultyLevel
{
    Beginner = 0,
    Intermediate = 1,
    Advanced = 2
}