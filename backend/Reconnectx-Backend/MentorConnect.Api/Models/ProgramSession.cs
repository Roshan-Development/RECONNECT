using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace MentorConnect.Api.Models;

public enum SessionStatus
{
    Scheduled,
    Completed,
    Cancelled,
    Missed
}

public class ProgramSession
{
    [Key]
    public Guid Id { get; set; }

    [Required]
    public Guid EnrollmentId { get; set; }

    [Required]
    public DateTime ScheduledTime { get; set; }

    [Required]
    public int DurationMinutes { get; set; } = 60;

    [Required]
    public SessionStatus Status { get; set; } = SessionStatus.Scheduled;

    [MaxLength(500)]
    public string? MeetingLink { get; set; }

    public string? Notes { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    // Navigation property
    [ForeignKey("EnrollmentId")]
    public ProgramEnrollment Enrollment { get; set; } = null!;
}
