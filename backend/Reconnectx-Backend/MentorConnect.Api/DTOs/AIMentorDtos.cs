// DTOs/AIMentorDtos.cs
using MentorConnect.Api.Models;
using System.Text.Json.Serialization;

namespace MentorConnect.Api.DTOs;

public class StartTestRequest
{
    public string Topic { get; set; } = string.Empty;
    public int Duration { get; set; } // in minutes
    public TestMode Mode { get; set; }
    public DifficultyLevel Difficulty { get; set; }
}

public class TestQuestion
{
    public int QuestionNumber { get; set; }
    public string QuestionText { get; set; } = string.Empty;
    public string QuestionType { get; set; } = "mcq"; // "mcq" or "coding"
    public List<string>? Options { get; set; } // For MCQ questions
    public string? CorrectAnswer { get; set; } // Stored but not sent to frontend initially
    public int Points { get; set; } = 1;
    [JsonPropertyName("starterCode")]
    public string? StarterCode { get; set; } // Base code template for coding questions
    [JsonPropertyName("codingDetails")]
    public CodingChallengeDetails? CodingDetails { get; set; } // For Coding questions
    public string Explanation { get; set; } = string.Empty;
}

public class CodingChallengeDetails
{
    public string Description { get; set; } = string.Empty;
    public string InputFormat { get; set; } = string.Empty;
    public string OutputFormat { get; set; } = string.Empty;
    public List<TestCase> Examples { get; set; } = new();
    public string Constraints { get; set; } = string.Empty;
    public string StarterCode { get; set; } = string.Empty;
}

public class TestCase
{
    public string Input { get; set; } = string.Empty;
    public string Output { get; set; } = string.Empty;
    public string Explanation { get; set; } = string.Empty;
}

public class GeneratedTestResponse
{
    public Guid TestId { get; set; }
    public string Topic { get; set; } = string.Empty;
    public int Duration { get; set; }
    public TestMode Mode { get; set; }
    public DifficultyLevel Difficulty { get; set; }
    public List<TestQuestion> Questions { get; set; } = new();
    public DateTime CreatedAt { get; set; }
}

public class TestAnswer
{
    public int QuestionNumber { get; set; }
    public string Answer { get; set; } = string.Empty;
    public int TimeSpentSeconds { get; set; }
}

public class SubmitTestRequest
{
    public Guid TestId { get; set; }
    public List<TestAnswer> Answers { get; set; } = new();
}

public class TestEvaluationResponse
{
    public Guid TestId { get; set; }
    public double Score { get; set; }
    public double Percentage { get; set; }
    public List<string> Strengths { get; set; } = new();
    public List<string> Weaknesses { get; set; } = new();
    public List<string> ImprovementSuggestions { get; set; } = new();
    public List<string> RecommendedTopics { get; set; } = new();
    public string FeedbackMessage { get; set; } = string.Empty;
    public Dictionary<string, double> SkillAnalysis { get; set; } = new();
    public Dictionary<string, double> DifficultyAnalysis { get; set; } = new();
    public TestTimeAnalysis? TimeAnalysis { get; set; }
    public DateTime CompletedAt { get; set; }
}

public class TestTimeAnalysis
{
    public int TotalTimeSeconds { get; set; }
    public double AverageTimePerQuestion { get; set; }
    public int FastestAnswerSeconds { get; set; }
    public int SlowestAnswerSeconds { get; set; }
}

public class TestHistoryItem
{
    public Guid TestId { get; set; }
    public string Topic { get; set; } = string.Empty;
    public TestMode Mode { get; set; }
    public DifficultyLevel Difficulty { get; set; }
    public int Duration { get; set; }
    public double? Score { get; set; }
    public double? Percentage { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime? CompletedAt { get; set; }
    public bool IsCompleted { get; set; }
}

public class TestDetailsResponse
{
    public Guid TestId { get; set; }
    public string Topic { get; set; } = string.Empty;
    public TestMode Mode { get; set; }
    public DifficultyLevel Difficulty { get; set; }
    public int Duration { get; set; }
    public List<TestQuestion> Questions { get; set; } = new();
    public List<TestAnswer> Answers { get; set; } = new();
    public double? Score { get; set; }
    public TestEvaluationResponse? Evaluation { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime? CompletedAt { get; set; }
}

public class ExecuteCodeRequest
{
    public string Code { get; set; } = string.Empty;
    public string Language { get; set; } = string.Empty;
    public string ProblemDescription { get; set; } = string.Empty;
    public List<TestCase> TestCases { get; set; } = new();
}

public class ExecuteCodeResponse
{
    public bool Success { get; set; }
    public string Output { get; set; } = string.Empty;
    public List<TestCaseResult> TestCaseResults { get; set; } = new();
    public string Error { get; set; } = string.Empty;
}

public class TestCaseResult
{
    public string Input { get; set; } = string.Empty;
    public string ExpectedOutput { get; set; } = string.Empty;
    public string ActualOutput { get; set; } = string.Empty;
    public bool Passed { get; set; }
}

public class GetHintRequest
{
    public string ProblemDescription { get; set; } = string.Empty;
    public string CurrentCode { get; set; } = string.Empty;
    public string Language { get; set; } = string.Empty;
}

public class GetHintResponse
{
    public string Hint { get; set; } = string.Empty;
}

public class CodeAnalysisRequest
{
    public string Code { get; set; } = string.Empty;
    public string Language { get; set; } = string.Empty;
    public string ProblemDescription { get; set; } = string.Empty;
}

public class CodeAnalysisResponse
{
    public string TimeComplexity { get; set; } = string.Empty;
    public string SpaceComplexity { get; set; } = string.Empty;
    public List<string> Improvements { get; set; } = new();
    public int CodeQualityScore { get; set; } // 0-100
}
