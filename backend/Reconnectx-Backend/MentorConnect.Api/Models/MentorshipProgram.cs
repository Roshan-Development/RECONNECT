using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace MentorConnect.Api.Models;

public class MentorshipProgram
{
    [Key]
    public Guid Id { get; set; }

    [Required]
    public Guid MentorId { get; set; }

    [Required]
    [MaxLength(100)]
    public string Title { get; set; } = string.Empty;

    [Required]
    [MaxLength(1000)]
    public string Description { get; set; } = string.Empty;

    [Required]
    public int DurationWeeks { get; set; } // 6, 8, or 12

    [Required]
    public int SessionsPerWeek { get; set; }

    [Required]
    [Column(TypeName = "decimal(18,2)")]
    public decimal Price { get; set; }

    [MaxLength(2000)]
    public string SessionPlan { get; set; } = string.Empty;

    [MaxLength(1000)]
    public string Expectations { get; set; } = string.Empty;

    [MaxLength(500)]
    public string CommunicationMethod { get; set; } = string.Empty;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public bool IsActive { get; set; } = true;

    // Navigation property
    [ForeignKey("MentorId")]
    public User Mentor { get; set; } = null!;
}
