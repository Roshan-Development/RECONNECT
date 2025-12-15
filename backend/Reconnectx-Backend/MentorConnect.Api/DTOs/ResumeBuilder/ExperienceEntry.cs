namespace MentorConnect.Api.DTOs.ResumeBuilder;

public class ExperienceEntry
{
    public string Role { get; set; } = string.Empty;
    public string Company { get; set; } = string.Empty;
    public string Duration { get; set; } = string.Empty;
    public List<string> Bullets { get; set; } = new();
}
