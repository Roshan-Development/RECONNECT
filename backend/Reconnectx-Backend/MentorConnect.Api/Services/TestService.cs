using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using MentorConnect.Api.Data;
using MentorConnect.Api.Models;

namespace MentorConnect.Api.Services;

public class TestService
{
    private readonly AppDbContext _context;
    private readonly CodeExecutionService _codeExecutionService;
    private readonly GeminiAiService _geminiService;
    private readonly ILogger<TestService> _logger;
    private readonly List<Problem> _problemBank;
    private readonly List<MCQQuestion> _mcqBank;

    public TestService(
        AppDbContext context,
        CodeExecutionService codeExecutionService,
        GeminiAiService geminiService,
        ILogger<TestService> logger)
    {
        _context = context;
        _codeExecutionService = codeExecutionService;
        _geminiService = geminiService;
        _logger = logger;
        
        // Load programming problems
        var problemJson = File.ReadAllText(Path.Combine(AppContext.BaseDirectory, "Data", "ProblemBank.json"));
        _problemBank = JsonSerializer.Deserialize<List<Problem>>(problemJson, new JsonSerializerOptions { PropertyNameCaseInsensitive = true }) ?? new List<Problem>();
        
        // Load MCQ questions
        var mcqPath = Path.Combine(AppContext.BaseDirectory, "Data", "MCQBank.json");
        if (File.Exists(mcqPath))
        {
            var mcqJson = File.ReadAllText(mcqPath);
            _mcqBank = JsonSerializer.Deserialize<List<MCQQuestion>>(mcqJson, new JsonSerializerOptions { PropertyNameCaseInsensitive = true }) ?? new List<MCQQuestion>();
            logger.LogInformation($"Loaded {_mcqBank.Count} MCQ questions from MCQBank.json");
        }
        else
        {
            _mcqBank = new List<MCQQuestion>();
            logger.LogWarning("MCQBank.json not found. MCQ tests will not be available.");
        }
    }

    public async Task<TestAttempt> StartTestAsync(Guid userId, TestMode mode, TestDifficulty difficulty, string? subject)
    {
        var attempt = new TestAttempt
        {
            Id = Guid.NewGuid(),
            UserId = userId,
            Mode = mode,
            Difficulty = difficulty,
            Subject = subject,
            StartedAt = DateTime.UtcNow,
            Status = TestStatus.InProgress,
            DurationSeconds = 3600
        };

        if (mode == TestMode.Programming)
        {
            // Select problems based on difficulty
            var problems = SelectProgrammingProblems(difficulty);
            foreach (var prob in problems)
            {
                attempt.ProgrammingProblems.Add(new ProgrammingAttemptProblem
                {
                    Id = Guid.NewGuid(),
                    TestAttemptId = attempt.Id,
                    ProblemId = prob.Id,
                    FinalVerdict = false
                });
            }
            attempt.MaxScore = problems.Count; // 1 point per problem
        }
        else
        {
            // Generate MCQs
            var mcqs = await GenerateMCQsAsync(subject, difficulty);
            int index = 0;
            
            // Use camelCase serialization to match frontend expectations
            var jsonOptions = new JsonSerializerOptions 
            { 
                PropertyNamingPolicy = JsonNamingPolicy.CamelCase 
            };
            
            foreach (var mcq in mcqs)
            {
                attempt.MCQAnswers.Add(new MCQAttemptAnswer
                {
                    Id = Guid.NewGuid(),
                    TestAttemptId = attempt.Id,
                    QuestionIndex = index++,
                    QuestionDataJson = JsonSerializer.Serialize(mcq, jsonOptions),
                    CorrectOption = mcq.CorrectOption,
                    IsCorrect = false
                });
            }
            attempt.MaxScore = mcqs.Count;
        }

        _context.TestAttempts.Add(attempt);
        await _context.SaveChangesAsync();

        return attempt;
    }

    public async Task<TestAttempt> SubmitTestAsync(Guid attemptId)
    {
        var attempt = await _context.TestAttempts
            .Include(t => t.ProgrammingProblems)
            .Include(t => t.MCQAnswers)
            .FirstOrDefaultAsync(t => t.Id == attemptId);

        if (attempt == null) throw new Exception("Test attempt not found");

        attempt.EndedAt = DateTime.UtcNow;
        attempt.Status = TestStatus.Submitted;

        // Calculate Score
        if (attempt.Mode == TestMode.Programming)
        {
            attempt.TotalScore = attempt.ProgrammingProblems.Count(p => p.FinalVerdict);
        }
        else
        {
            attempt.TotalScore = attempt.MCQAnswers.Count(a => a.IsCorrect);
        }

        await _context.SaveChangesAsync();
        return attempt;
    }

    private List<Problem> SelectProgrammingProblems(TestDifficulty difficulty)
    {
        // Filter by difficulty
        var easy = _problemBank.Where(p => p.Difficulty.Equals("Easy", StringComparison.OrdinalIgnoreCase)).ToList();
        var medium = _problemBank.Where(p => p.Difficulty.Equals("Medium", StringComparison.OrdinalIgnoreCase)).ToList();
        var hard = _problemBank.Where(p => p.Difficulty.Equals("Hard", StringComparison.OrdinalIgnoreCase)).ToList();

        var selected = new List<Problem>();
        var rnd = new Random();

        switch (difficulty)
        {
            case TestDifficulty.Easy:
                selected.AddRange(easy.OrderBy(x => rnd.Next()).Take(3));
                break;
            case TestDifficulty.Medium:
                selected.AddRange(medium.OrderBy(x => rnd.Next()).Take(2));
                break;
            case TestDifficulty.Hard:
                selected.AddRange(hard.OrderBy(x => rnd.Next()).Take(1));
                break;
        }
        
        // Fallback if not enough problems
        if (selected.Count == 0) selected.AddRange(_problemBank.Take(1));

        return selected;
    }

    private Task<List<MCQQuestion>> GenerateMCQsAsync(string? subject, TestDifficulty difficulty)
    {
        // Determine required count based on difficulty
        int requiredCount = difficulty switch
        {
            TestDifficulty.Easy => 60,
            TestDifficulty.Medium => 30,
            TestDifficulty.Hard => 15,
            _ => 15
        };

        // Filter questions by subject and difficulty
        var availableQuestions = _mcqBank
            .Where(q => q.Difficulty.Equals(difficulty.ToString(), StringComparison.OrdinalIgnoreCase))
            .ToList();

        // Further filter by subject if specified
        if (!string.IsNullOrEmpty(subject))
        {
            var subjectQuestions = availableQuestions
                .Where(q => q.Subject.Equals(subject, StringComparison.OrdinalIgnoreCase))
                .ToList();
            
            if (subjectQuestions.Count > 0)
            {
                availableQuestions = subjectQuestions;
            }
            // If no questions for specific subject, keep all questions at this difficulty
        }

        // Check if we have enough questions
        if (availableQuestions.Count == 0)
        {
            _logger.LogWarning($"No MCQ questions available for subject: {subject}, difficulty: {difficulty}");
            throw new InvalidOperationException($"Not enough questions available for {difficulty} difficulty. Please try a different difficulty level.");
        }

        // Shuffle and select required number (or all available if fewer)
        var random = new Random();
        var shuffled = availableQuestions.OrderBy(_ => random.Next()).ToList();
        
        List<MCQQuestion> selected;
        if (shuffled.Count >= requiredCount)
        {
            selected = shuffled.Take(requiredCount).ToList();
        }
        else
        {
            // Not enough questions - reuse with warning
            _logger.LogWarning($"Only {shuffled.Count} questions available for {difficulty} difficulty, but {requiredCount} requested. Reusing questions.");
            selected = new List<MCQQuestion>(shuffled);
            
            // Reuse questions to fill the gap if needed (with shuffle)
            while (selected.Count < requiredCount)
            {
                var remaining = requiredCount - selected.Count;
                var toAdd = shuffled.OrderBy(_ => random.Next()).Take(remaining);
                selected.AddRange(toAdd);
            }
        }

        return Task.FromResult(selected);
    }
    
    public Problem? GetProblem(string id)
    {
        return _problemBank.FirstOrDefault(p => p.Id == id);
    }
}

// Helper classes for JSON deserialization
public class Problem
{
    public string Id { get; set; }
    public string Title { get; set; }
    public string Difficulty { get; set; }
    public string Statement { get; set; }
    public string Constraints { get; set; }
    public string InputFormat { get; set; }
    public string OutputFormat { get; set; }
    public List<Example> Examples { get; set; }
    public List<TestCase> TestCases { get; set; }
    public List<string> Tags { get; set; }
}

public class Example
{
    public string Input { get; set; }
    public string Output { get; set; }
    public string Explanation { get; set; }
}

public class TestCase
{
    public string Input { get; set; }
    public string ExpectedOutput { get; set; }
}

public class MCQQuestion
{
    public string Id { get; set; } = "";
    public string Subject { get; set; } = "";
    public string Difficulty { get; set; } = "";
    public string QuestionText { get; set; } = "";
    public List<string> Options { get; set; } = new();
    public string CorrectOption { get; set; } = "";
    public string Explanation { get; set; } = "";
}
