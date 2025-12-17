// DTOs/AdminDtos.cs
namespace MentorConnect.Api.DTOs;

public class PendingMentorDto
{
    public Guid UserId { get; set; }
    public string FullName { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Headline { get; set; } = string.Empty;
    public string Expertise { get; set; } = string.Empty;
    public string Company { get; set; } = string.Empty;
    public int YearsExperience { get; set; }
    public decimal PricePerSession { get; set; }
    public DateTime CreatedAt { get; set; }
}

public class ApproveMentorRequest
{
    public string? Note { get; set; }
}

public class RejectMentorRequest
{
    public string Reason { get; set; } = string.Empty;
}

public class UserStatsDto
{
    public int TotalMentees { get; set; }
    public int TotalMentors { get; set; }
    public int ActiveMentors { get; set; }
    public int PendingMentors { get; set; }
    public int RejectedMentors { get; set; }
    public int TotalBookings { get; set; }
    public int CompletedBookings { get; set; }

    // New Analytics Data
    public List<UserGrowthDataPoint> UserGrowth { get; set; } = new();
    public List<BookingTrendDataPoint> BookingTrends { get; set; } = new();
}

public class UserGrowthDataPoint
{
    public string Month { get; set; } = string.Empty;
    public int Mentees { get; set; }
    public int Mentors { get; set; }
}

public class BookingTrendDataPoint
{
    public string Month { get; set; } = string.Empty;
    public int Completed { get; set; }
    public int Cancelled { get; set; }
}