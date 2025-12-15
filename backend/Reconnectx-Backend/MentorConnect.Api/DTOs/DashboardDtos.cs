namespace MentorConnect.Api.DTOs;

public class MentorDashboardStatsDto
{
    public decimal TotalEarnings { get; set; }
    public int ActiveMentees { get; set; }
    public int UpcomingSessionsCount { get; set; }
    public double HoursMentored { get; set; }
    public int Level { get; set; }
    public int XP { get; set; }
    public string NextMilestone { get; set; } = string.Empty;
}

public class MenteeDashboardStatsDto
{
    public int TotalSessions { get; set; }
    public int UpcomingSessionsCount { get; set; }
    public int ActiveMentors { get; set; }
    public double HoursLearned { get; set; }
    public int Level { get; set; }
    public int XP { get; set; }
    public string NextMilestone { get; set; } = string.Empty;
}
