using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Text.Json.Serialization;

namespace MentorConnect.Api.Models;

public class ProgrammingAttemptProblem
{
    [Key]
    public Guid Id { get; set; }

    [Required]
    public Guid TestAttemptId { get; set; }

    [Required]
    public string ProblemId { get; set; }

    public string? SelectedLanguage { get; set; }

    public string? LatestCode { get; set; }

    public bool FinalVerdict { get; set; } // Pass/Fail

    [Column(TypeName = "jsonb")]
    public string? TestcaseResultsJson { get; set; } // JSON storing results of 2 testcases

    public string? ComplexityTime { get; set; }

    public string? ComplexitySpace { get; set; }

    public string? ComplexityExplanation { get; set; }

    [NotMapped]
    public MentorConnect.Api.Services.Problem? Problem { get; set; }

    // Navigation property
    [ForeignKey("TestAttemptId")]
    [JsonIgnore]
    public TestAttempt TestAttempt { get; set; }
}
