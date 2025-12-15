using System;

namespace MentorConnect.Api.DTOs;

public class MentorshipProgramDto
{
    public Guid Id { get; set; }
    public Guid MentorId { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public int DurationWeeks { get; set; }
    public int SessionsPerWeek { get; set; }
    public decimal Price { get; set; }
    public string SessionPlan { get; set; } = string.Empty;
    public string Expectations { get; set; } = string.Empty;
    public string CommunicationMethod { get; set; } = string.Empty;
    public bool IsActive { get; set; }
    public DateTime CreatedAt { get; set; }
    
    // Optional: Include mentor details for public listing
    public string? MentorName { get; set; }
    public string? MentorHeadline { get; set; }
    public string? MentorProfileImage { get; set; }
}

public class CreateProgramRequest
{
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public int DurationWeeks { get; set; }
    public int SessionsPerWeek { get; set; }
    public decimal Price { get; set; }
    public string SessionPlan { get; set; } = string.Empty;
    public string Expectations { get; set; } = string.Empty;
    public string CommunicationMethod { get; set; } = string.Empty;
}
