using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Text.Json.Serialization;

namespace MentorConnect.Api.Models;

public class MCQAttemptAnswer
{
    [Key]
    public Guid Id { get; set; }

    [Required]
    public Guid TestAttemptId { get; set; }

    [Required]
    public int QuestionIndex { get; set; }

    [Column(TypeName = "jsonb")]
    public string QuestionDataJson { get; set; } // Snapshot of the question

    public string? SelectedOption { get; set; }

    public string CorrectOption { get; set; }

    public bool IsCorrect { get; set; }

    public bool MarkedForReview { get; set; }

    // Navigation property
    [ForeignKey("TestAttemptId")]
    [JsonIgnore]
    public TestAttempt TestAttempt { get; set; }
}
