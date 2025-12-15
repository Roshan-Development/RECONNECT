// DTOs/MenteeDtos.cs
namespace MentorConnect.Api.DTOs;

public class MenteeProfileDto
{
    public Guid Id { get; set; }
    public Guid UserId { get; set; }
    public string CurrentRole { get; set; } = string.Empty;
    public string TargetRole { get; set; } = string.Empty;
    public string TargetCompany { get; set; } = string.Empty;
    public string Goals { get; set; } = string.Empty;
    public int Credits { get; set; }
}

public class UpdateMenteeProfileRequest
{
    public string CurrentRole { get; set; } = string.Empty;
    public string TargetRole { get; set; } = string.Empty;
    public string TargetCompany { get; set; } = string.Empty;
    public string Goals { get; set; } = string.Empty;
}

public class MentorListDto
{
    public Guid MentorId { get; set; }
    public string Name { get; set; } = string.Empty;
    public string? ProfileImageUrl { get; set; }
    public string Headline { get; set; } = string.Empty;
    public List<string> Skills { get; set; } = new();
    public string Company { get; set; } = string.Empty;
    public int YearsExperience { get; set; }
    public decimal PricePerSession { get; set; }
    public double AverageRating { get; set; }
    public int TotalRatings { get; set; }
    public int Age { get; set; }
    public decimal MinSalary { get; set; }
    public decimal MaxSalary { get; set; }
    public string? Bio { get; set; }
    public string? LinkedInUrl { get; set; }
    public string? GitHubUrl { get; set; }
}

public class MentorSearchFilters
{
    public string? Skill { get; set; }
    public decimal? MinPrice { get; set; }
    public decimal? MaxPrice { get; set; }
    public int? MinExperience { get; set; }
    public int? MaxExperience { get; set; }
    public int? MinAge { get; set; }
    public int? MaxAge { get; set; }
    public decimal? MinSalary { get; set; }
    public decimal? MaxSalary { get; set; }
    public string? Company { get; set; }
    public double? MinRating { get; set; }
}