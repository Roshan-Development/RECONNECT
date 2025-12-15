using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using MentorConnect.Api.Data;
using MentorConnect.Api.Models;
using MentorConnect.Api.Services;

namespace MentorConnect.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class TestController : ControllerBase
{
    private readonly TestService _testService;
    private readonly CodeExecutionService _codeExecutionService;
    private readonly GeminiAiService _geminiService;
    private readonly AppDbContext _context;

    public TestController(
        TestService testService,
        CodeExecutionService codeExecutionService,
        GeminiAiService geminiService,
        AppDbContext context)
    {
        _testService = testService;
        _codeExecutionService = codeExecutionService;
        _geminiService = geminiService;
        _context = context;
    }

    private Guid GetCurrentUserId()
    {
        var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        return Guid.Parse(userIdClaim ?? throw new UnauthorizedAccessException());
    }

    [HttpPost("start")]
    public async Task<ActionResult<TestAttempt>> StartTest([FromBody] StartTestRequest request)
    {
        try
        {
            var userId = GetCurrentUserId();
            var attempt = await _testService.StartTestAsync(userId, request.Mode, request.Difficulty, request.Subject);
            
            // Reload with includes to ensure navigation properties are populated for JSON serialization
            var loaded = await _context.TestAttempts
                .Include(t => t.ProgrammingProblems)
                .Include(t => t.MCQAnswers)
                .FirstOrDefaultAsync(t => t.Id == attempt.Id);
            
            return Ok(loaded);
        }
        catch (Exception ex)
        {
            return BadRequest(new { error = ex.Message });
        }
    }

    [HttpPost("submit")]
    public async Task<ActionResult<TestAttempt>> SubmitTest([FromBody] SubmitTestRequest request)
    {
        var attempt = await _testService.SubmitTestAsync(request.TestAttemptId);
        return Ok(attempt);
    }

    [HttpPost("run-code")]
    public async Task<ActionResult<CodeExecutionResult>> RunCode([FromBody] RunCodeRequest request)
    {
        // Get problem to get test cases
        var problem = _testService.GetProblem(request.ProblemId);
        if (problem == null) return NotFound("Problem not found");

        // Run against test cases
        var results = new List<TestCaseResult>();
        bool allPassed = true;

        foreach (var tc in problem.TestCases)
        {
            var result = await _codeExecutionService.ExecuteCodeAsync(request.Language, request.Code, tc.Input);
            var passed = result.Success && result.Output.Trim() == tc.ExpectedOutput.Trim();
            if (!passed) allPassed = false;

            results.Add(new TestCaseResult
            {
                Input = tc.Input,
                ExpectedOutput = tc.ExpectedOutput,
                ActualOutput = result.Output,
                Passed = passed,
                Error = result.Error
            });
        }

        return Ok(new { AllPassed = allPassed, Results = results });
    }

    [HttpPost("submit-code")]
    public async Task<ActionResult> SubmitCode([FromBody] SubmitCodeRequest request)
    {
        var attemptProblem = await _context.ProgrammingAttemptProblems
            .FirstOrDefaultAsync(p => p.TestAttemptId == request.TestAttemptId && p.ProblemId == request.ProblemId);

        if (attemptProblem == null) return NotFound("Problem attempt not found");

        // Run code
        var problem = _testService.GetProblem(request.ProblemId);
        bool allPassed = true;
        var results = new List<TestCaseResult>();

        foreach (var tc in problem.TestCases)
        {
            var result = await _codeExecutionService.ExecuteCodeAsync(request.Language, request.Code, tc.Input);
            var passed = result.Success && result.Output.Trim() == tc.ExpectedOutput.Trim();
            if (!passed) allPassed = false;
            
            results.Add(new TestCaseResult
            {
                Input = tc.Input,
                ExpectedOutput = tc.ExpectedOutput,
                ActualOutput = result.Output,
                Passed = passed
            });
        }

        // Update attempt
        attemptProblem.SelectedLanguage = request.Language;
        attemptProblem.LatestCode = request.Code;
        attemptProblem.FinalVerdict = allPassed;
        attemptProblem.TestcaseResultsJson = System.Text.Json.JsonSerializer.Serialize(results);

        // Complexity Analysis
        if (allPassed)
        {
            var complexity = await _geminiService.AnalyzeCodeComplexityAsync(request.Code, problem.Statement);
            attemptProblem.ComplexityTime = complexity.TimeComplexity;
            attemptProblem.ComplexitySpace = complexity.SpaceComplexity;
            attemptProblem.ComplexityExplanation = complexity.Explanation;
        }

        await _context.SaveChangesAsync();
        return Ok(new { Passed = allPassed, Complexity = attemptProblem.ComplexityExplanation });
    }
    
    [HttpPost("save-mcq")]
    public async Task<ActionResult> SaveMCQAnswer([FromBody] SaveMCQRequest request)
    {
        var answer = await _context.MCQAttemptAnswers
            .FirstOrDefaultAsync(a => a.TestAttemptId == request.TestAttemptId && a.QuestionIndex == request.QuestionIndex);

        if (answer == null) return NotFound("Answer record not found");

        answer.SelectedOption = request.SelectedOption;
        answer.MarkedForReview = request.MarkedForReview;
        
        // Check correctness immediately or at submit? Requirements say "Evaluate answers/submissions" at end, 
        // but we can store IsCorrect now for easier calculation later.
        answer.IsCorrect = answer.SelectedOption == answer.CorrectOption;

        await _context.SaveChangesAsync();
        return Ok();
    }

    [HttpGet("history")]
    public async Task<ActionResult<List<object>>> GetHistory()
    {
        var userId = GetCurrentUserId();
        var history = await _context.TestAttempts
            .Where(t => t.UserId == userId)
            .OrderByDescending(t => t.StartedAt)
            .ToListAsync();
        
        // Map to TestHistoryItem format expected by frontend
        var result = history.Select(t => new {
            testId = t.Id.ToString(),
            topic = t.Subject ?? (t.Mode == TestMode.Programming ? "Programming Challenge" : "MCQ Quiz"),
            mode = (int)t.Mode,
            difficulty = (int)t.Difficulty,
            createdAt = t.StartedAt,
            duration = t.DurationSeconds / 60, // Convert to minutes
            isCompleted = t.Status == TestStatus.Completed,
            percentage = t.MaxScore > 0 ? ((double)t.TotalScore / t.MaxScore) * 100 : 0,
            score = t.TotalScore,
            maxScore = t.MaxScore
        }).ToList();
        
        return Ok(result);
    }
    
    [HttpGet("{id}")]
    public async Task<ActionResult<TestAttempt>> GetTest(Guid id)
    {
        var userId = GetCurrentUserId();
        var test = await _context.TestAttempts
            .Include(t => t.ProgrammingProblems)
            .Include(t => t.MCQAnswers)
            .FirstOrDefaultAsync(t => t.Id == id && t.UserId == userId);
            
        if (test == null) return NotFound();

        // Populate problem details for Programming mode
        if (test.Mode == TestMode.Programming)
        {
            foreach (var p in test.ProgrammingProblems)
            {
                // We can't modify the entity directly if it's tracked and we are adding non-mapped properties.
                // But since we are returning JSON, we can use a DTO or dynamic object, or just rely on the fact that we can't easily add it to the entity class without [NotMapped].
                // A better approach is to return a DTO.
                // However, to save time and keep it simple, I'll assume the frontend can fetch problem details if I don't send them, 
                // OR I can add a [NotMapped] property to ProgrammingAttemptProblem and populate it.
                // Let's go with the [NotMapped] property approach in the model first.
                
                var problem = _testService.GetProblem(p.ProblemId);
                if (problem != null)
                {
                    p.Problem = problem;
                }
            }
        }
        
        return Ok(test);
    }
}

public class StartTestRequest
{
    public TestMode Mode { get; set; }
    public TestDifficulty Difficulty { get; set; }
    public string? Subject { get; set; }
}

public class SubmitTestRequest
{
    public Guid TestAttemptId { get; set; }
}

public class RunCodeRequest
{
    public string ProblemId { get; set; }
    public string Language { get; set; }
    public string Code { get; set; }
}

public class SubmitCodeRequest
{
    public Guid TestAttemptId { get; set; }
    public string ProblemId { get; set; }
    public string Language { get; set; }
    public string Code { get; set; }
}

public class SaveMCQRequest
{
    public Guid TestAttemptId { get; set; }
    public int QuestionIndex { get; set; }
    public string SelectedOption { get; set; }
    public bool MarkedForReview { get; set; }
}

public class TestCaseResult
{
    public string Input { get; set; }
    public string ExpectedOutput { get; set; }
    public string ActualOutput { get; set; }
    public bool Passed { get; set; }
    public string Error { get; set; }
}
