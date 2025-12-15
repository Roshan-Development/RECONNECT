// DTOs/AuthDtos.cs
namespace MentorConnect.Api.DTOs;

public class RegisterMenteeRequest
{
    public string FullName { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Password { get; set; } = string.Empty;
    public string? ProfileImage { get; set; } // Base64 encoded image
    public string CurrentRole { get; set; } = string.Empty;
    public string TargetRole { get; set; } = string.Empty;
    public string TargetCompany { get; set; } = string.Empty;
    public string Goals { get; set; } = string.Empty;
}

public class RegisterMentorRequest
{
    public string FullName { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Password { get; set; } = string.Empty;
    public string? ProfileImage { get; set; } // Base64 encoded image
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

public class LoginRequest
{
    public string Email { get; set; } = string.Empty;
    public string Password { get; set; } = string.Empty;
}

public class LoginResponse
{
    public string Token { get; set; } = string.Empty;
    public Guid UserId { get; set; }
    public string FullName { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Role { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public string? ProfileImageUrl { get; set; }
}

public class UserProfileResponse
{
    public Guid UserId { get; set; }
    public string FullName { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Role { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public string? ProfileImageUrl { get; set; }
    public object? Profile { get; set; }
}