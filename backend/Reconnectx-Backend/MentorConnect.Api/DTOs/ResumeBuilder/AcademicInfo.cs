namespace MentorConnect.Api.DTOs.ResumeBuilder;

public class AcademicInfo
{
    public string Degree { get; set; } = string.Empty;
    public string College { get; set; } = string.Empty;
    public string Year { get; set; } = string.Empty;
    public string Score { get; set; } = string.Empty;
    public List<string> Highlights { get; set; } = new();
}
