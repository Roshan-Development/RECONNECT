using System.ComponentModel.DataAnnotations;

namespace MentorConnect.Api.DTOs;

public class ResumeAnalysisRequest
{
    [Required]
    public IFormFile Resume { get; set; } = null!;

    [Required]
    public string TargetRole { get; set; } = string.Empty;
}

public class ResumeAnalysisResponse
{
    public int Score { get; set; }
    public string Summary { get; set; } = string.Empty;
    public List<string> Strengths { get; set; } = new();
    public List<string> Weaknesses { get; set; } = new();
    public List<string> ImprovementSuggestions { get; set; } = new();
}

public class ResumeRoadmapProfileDto
{
    public string CurrentRole { get; set; } = string.Empty;
    public List<string> Skills { get; set; } = new();
    public string Industry { get; set; } = string.Empty;
    public string SkillLevel { get; set; } = "Beginner"; // Beginner, Intermediate, Advanced
    public int ExperienceYears { get; set; }
}

public class ResumeBuilderRequest
{
    public object UserData { get; set; } = new();
}
