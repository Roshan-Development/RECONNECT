// DTOs/MentorRecommendationDto.cs
namespace MentorConnect.Api.DTOs;

public class MentorRecommendationDto
{
    public Guid MentorId { get; set; }
    public string MentorName { get; set; } = string.Empty;
    public string Headline { get; set; } = string.Empty;
    public string Company { get; set; } = string.Empty;
    public string Expertise { get; set; } = string.Empty;
    public string? ProfileImageUrl { get; set; }
    public int YearsExperience { get; set; }
    public decimal PricePerSession { get; set; }
    public int MatchScore { get; set; }  // 0-100
    public string MatchReason { get; set; } = string.Empty;
    public string? Bio { get; set; }
}

public class GeminiRecommendationResponse
{
    public string MentorId { get; set; } = string.Empty;
    public string MentorName { get; set; } = string.Empty;
    public int MatchScore { get; set; }
    public string Reason { get; set; } = string.Empty;
}
