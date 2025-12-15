namespace MentorConnect.Api.DTOs.ResumeBuilder;

public class ProjectEntry
{
    public string Name { get; set; } = string.Empty;
    public List<string> Tech { get; set; } = new();
    public List<string> Bullets { get; set; } = new();
}
