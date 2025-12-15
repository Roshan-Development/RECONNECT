namespace MentorConnect.Api.DTOs.ResumeBuilder;

public class EnhanceFieldRequest
{
    public string FieldText { get; set; } = string.Empty;
    public string TargetRole { get; set; } = string.Empty;
}

public class EnhanceFieldResponse
{
    public string EnhancedText { get; set; } = string.Empty;
}
