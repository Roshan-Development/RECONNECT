// Models/MenteeProfile.cs
namespace MentorConnect.Api.Models;

public class MenteeProfile
{
    public Guid Id { get; set; }
    public Guid UserId { get; set; }
    public string CurrentRole { get; set; } = string.Empty;
    public string TargetRole { get; set; } = string.Empty;
    public string TargetCompany { get; set; } = string.Empty;
    public string Goals { get; set; } = string.Empty;
    public int Credits { get; set; } = 0;
    public DateTime CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }

    // Navigation property
    public User User { get; set; } = null!;
}