namespace MentorConnect.Api.DTOs;

public class CareerRoadmapResponse
{
    public string Overview { get; set; } = string.Empty;
    public List<GoalBreakdownItem> GoalBreakdown { get; set; } = new();
    public List<WeeklyScheduleItem> WeeklySchedule { get; set; } = new();
    public List<ProjectItem> Projects { get; set; } = new();
    public List<LearningResourceItem> LearningResources { get; set; } = new();
    public string InterviewPrep { get; set; } = string.Empty;
    public string SalaryStrategy { get; set; } = string.Empty;
    public List<TimelineItem> Timeline { get; set; } = new();
    public string Summary { get; set; } = string.Empty;
    
    // Pro sections
    public OpenSourceGuideItem OpenSourceGuide { get; set; } = new();
    public List<CommunityLinkItem> CommunityLinks { get; set; } = new();
    public List<CertificationPathItem> CertificationPath { get; set; } = new();
}

public class OpenSourceGuideItem
{
    public string Description { get; set; } = string.Empty;
    public List<string> BeginnerFriendlyRepos { get; set; } = new();
    public List<string> ContributionSteps { get; set; } = new();
}

public class CommunityLinkItem
{
    public string Name { get; set; } = string.Empty;
    public string Url { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
}

public class CertificationPathItem
{
    public string Name { get; set; } = string.Empty;
    public string Provider { get; set; } = string.Empty;
    public string EstimatedCost { get; set; } = string.Empty; // INR
    public string Url { get; set; } = string.Empty;
}

public class GoalBreakdownItem
{
    public string Timeframe { get; set; } = string.Empty;
    public string Focus { get; set; } = string.Empty;
    public string Activities { get; set; } = string.Empty;
    public List<string> Resources { get; set; } = new();
}

public class WeeklyScheduleItem
{
    public string Week { get; set; } = string.Empty;
    public string Focus { get; set; } = string.Empty;
    public string Tasks { get; set; } = string.Empty;
    public string Context { get; set; } = string.Empty; // Why this matters
    public List<DailyBreakdownItem> DailyBreakdown { get; set; } = new();
    public List<string> Resources { get; set; } = new();
}

public class DailyBreakdownItem
{
    public string Day { get; set; } = string.Empty;
    public string Activity { get; set; } = string.Empty;
    public string ActivityType { get; set; } = string.Empty; // Learn, Practice, Build
    public List<string> Resources { get; set; } = new();
}

public class ProjectItem
{
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public List<string> Resources { get; set; } = new();
}

public class LearningResourceItem
{
    public string Label { get; set; } = string.Empty;
    public string Url { get; set; } = string.Empty;
}

public class TimelineItem
{
    public string Milestone { get; set; } = string.Empty;
    public string Date { get; set; } = string.Empty;
}
