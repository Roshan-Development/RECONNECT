// Models/MentorProfile.cs
namespace MentorConnect.Api.Models;

public class MentorProfile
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
    public DateTime CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }

    // Navigation property
    public User User { get; set; } = null!;
}