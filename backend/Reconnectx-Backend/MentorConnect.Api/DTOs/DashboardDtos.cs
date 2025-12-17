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
    
    // New Analytics Data
    public List<EarningsDataPoint> EarningsHistory { get; set; } = new();
    public List<SatisfactionDataPoint> SatisfactionDistribution { get; set; } = new();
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

    // New Analytics Data
    public List<ActivityDataPoint> LearningActivity { get; set; } = new();
}

public class EarningsDataPoint
{
    public string Month { get; set; } = string.Empty;
    public decimal Amount { get; set; }
}

public class SatisfactionDataPoint
{
    public string Rating { get; set; } = string.Empty;
    public int Count { get; set; }
    public string Fill { get; set; } = string.Empty; // Hex color code
}

public class ActivityDataPoint
{
    public string Month { get; set; } = string.Empty;
    public double Hours { get; set; }
}
