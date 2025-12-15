namespace MentorConnect.Api.DTOs;

public class GenerateRoadmapRequest
{
    public string CurrentRole { get; set; } = string.Empty;
    public string TargetRole { get; set; } = string.Empty;
    public List<string> Skills { get; set; } = new();
    public string CareerGoal { get; set; } = string.Empty;
    
    // New fields from reference app
    public string TargetCompany { get; set; } = string.Empty;
    public string IndustrySector { get; set; } = string.Empty;
    public string TargetSalary { get; set; } = string.Empty;
    public int TimeframeMonths { get; set; } = 6;
    public int HoursPerWeek { get; set; } = 10;
    
    // Pro fields
    public string PreferredLearningStyle { get; set; } = string.Empty; // e.g., Visual, Hands-on, Reading
    public string CurrentSkillLevel { get; set; } = string.Empty; // e.g., Beginner, Intermediate, Advanced
}
