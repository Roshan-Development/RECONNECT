// DTOs/MentorDtos.cs
namespace MentorConnect.Api.DTOs;

public class MentorProfileDto
{
    public Guid Id { get; set; }
    public Guid UserId { get; set; }
    public string Headline { get; set; } = string.Empty;
    public string ExpertiseCsv { get; set; } = string.Empty;
    public string Company { get; set; } = string.Empty;
    public int YearsExperience { get; set; }
    public int Age { get; set; }
    public decimal PricePerSession { get; set; }
    public decimal MinSalary { get; set; }
    public decimal MaxSalary { get; set; }
    public string? Bio { get; set; }
    public string? LinkedInUrl { get; set; }
    public string? GitHubUrl { get; set; }
    public bool IsApproved { get; set; }
}

public class UpdateMentorProfileRequest
{
    public string Headline { get; set; } = string.Empty;
    public string Expertise { get; set; } = string.Empty;
    public string Company { get; set; } = string.Empty;
    public int YearsExperience { get; set; }
    public int Age { get; set; }
    public decimal PricePerSession { get; set; }
    public decimal MinSalary { get; set; }
    public decimal MaxSalary { get; set; }
    public string? Bio { get; set; }
    public string? LinkedInUrl { get; set; }
    public string? GitHubUrl { get; set; }
}

public class CreateSlotRequest
{
    public DateTime StartTime { get; set; }
    public DateTime EndTime { get; set; }
}

public class AvailabilitySlotDto
{
    public Guid Id { get; set; }
    public Guid MentorId { get; set; }
    public DateTime StartTime { get; set; }
    public DateTime EndTime { get; set; }
    public string Status { get; set; } = string.Empty;
}