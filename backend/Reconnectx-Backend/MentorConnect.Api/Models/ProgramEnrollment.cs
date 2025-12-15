using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace MentorConnect.Api.Models;

public enum EnrollmentStatus
{
    Active,
    Completed,
    Cancelled
}

public class ProgramEnrollment
{
    [Key]
    public Guid Id { get; set; }

    [Required]
    public Guid ProgramId { get; set; }

    [Required]
    public Guid MenteeId { get; set; }

    public DateTime StartDate { get; set; } = DateTime.UtcNow;

    public EnrollmentStatus Status { get; set; } = EnrollmentStatus.Active;

    public int SessionsCompleted { get; set; } = 0;

    public int TotalSessions { get; set; }

    // Navigation properties
    [ForeignKey("ProgramId")]
    public MentorshipProgram Program { get; set; } = null!;

    [ForeignKey("MenteeId")]
    public User Mentee { get; set; } = null!;
}
