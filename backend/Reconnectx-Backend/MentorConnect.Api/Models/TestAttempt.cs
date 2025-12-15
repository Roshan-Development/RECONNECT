using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Text.Json.Serialization;

namespace MentorConnect.Api.Models;

public enum TestMode
{
    Programming,
    MCQ
}

public enum TestDifficulty
{
    Easy,
    Medium,
    Hard
}

public enum TestStatus
{
    InProgress,
    Submitted,
    Completed,
    Timeout
}

public class TestAttempt
{
    [Key]
    public Guid Id { get; set; }

    [Required]
    public Guid UserId { get; set; }

    [Required]
    public TestMode Mode { get; set; }

    [Required]
    public TestDifficulty Difficulty { get; set; }

    public string? Subject { get; set; } // Nullable for Programming mode

    [Required]
    public DateTime StartedAt { get; set; }

    public DateTime? EndedAt { get; set; }

    [Required]
    public int DurationSeconds { get; set; } = 3600; // Fixed 60 mins

    [Required]
    public TestStatus Status { get; set; }

    public int TotalScore { get; set; }

    public int MaxScore { get; set; }

    // Navigation properties
    [ForeignKey("UserId")]
    [JsonIgnore]
    public User? User { get; set; }

    public List<ProgrammingAttemptProblem> ProgrammingProblems { get; set; } = new();
    public List<MCQAttemptAnswer> MCQAnswers { get; set; } = new();
}
