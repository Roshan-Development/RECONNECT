namespace MentorConnect.Api.DTOs.ResumeBuilder;

public class GenerateResumeRequest
{
    public ResumeData ResumeData { get; set; } = new();
}

public class GenerateResumeResponse
{
    public string ResumeText { get; set; } = string.Empty;
}
