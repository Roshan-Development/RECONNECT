// Controllers/AIMentorController.cs
using System.Security.Claims;
using System.Text.Json;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using MentorConnect.Api.Data;
using MentorConnect.Api.DTOs;
using MentorConnect.Api.Models;
using MentorConnect.Api.Services;

namespace MentorConnect.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class AIMentorController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly GeminiAiService _geminiService;
    private readonly ILogger<AIMentorController> _logger;

    public AIMentorController(
        AppDbContext context,
        GeminiAiService geminiService,
        ILogger<AIMentorController> logger)
    {
        _context = context;
        _geminiService = geminiService;
        _logger = logger;
    }

    private Guid GetCurrentUserId()
    {
        var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        return Guid.Parse(userIdClaim ?? throw new UnauthorizedAccessException("User not authenticated"));
    }

    private async Task<Guid> GetMenteeIdAsync(Guid userId)
    {
        var mentee = await _context.MenteeProfiles
            .Where(m => m.UserId == userId)
            .Select(m => m.Id)
            .FirstOrDefaultAsync();

        if (mentee == Guid.Empty)
        {
            throw new BadHttpRequestException("Mentee profile not found");
        }

        return mentee;
    }



    // POST: api/aimentor/execute-code
    [HttpPost("execute-code")]
    public async Task<ActionResult<ExecuteCodeResponse>> ExecuteCode([FromBody] ExecuteCodeRequest request)
    {
        try
        {
            // Basic validation
            if (string.IsNullOrWhiteSpace(request.Code))
            {
                return BadRequest(new { error = "Code cannot be empty" });
            }

            _logger.LogInformation($"Executing code for language: {request.Language}");

            var result = await _geminiService.ExecuteCodeAsync(request);
            return Ok(result);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error executing code");
            return StatusCode(500, new { error = "Failed to execute code", details = ex.Message });
        }
    }

    [HttpPost("hint")]
    public async Task<IActionResult> GetHint([FromBody] GetHintRequest request)
    {
        try
        {
            var result = await _geminiService.GetSmartHintAsync(request);
            return Ok(result);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { error = "Failed to get hint", details = ex.Message });
        }
    }

    [HttpPost("analyze-performance")]
    public async Task<IActionResult> AnalyzeCodePerformance([FromBody] CodeAnalysisRequest request)
    {
        try
        {
            var result = await _geminiService.AnalyzeCodePerformanceAsync(request);
            return Ok(result);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { error = "Failed to analyze code", details = ex.Message });
        }
    }

        [HttpPost("generate-roadmap")]
    public async Task<ActionResult<CareerRoadmapResponse>> GenerateCareerRoadmap([FromBody] GenerateRoadmapRequest request)
    {
        try
        {
            _logger.LogInformation($"Generating career roadmap for role: {request.TargetRole}, Company: {request.TargetCompany}");
            
            var roadmap = await _geminiService.GenerateCareerRoadmapAsync(request);
            return Ok(roadmap);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, $"Error generating career roadmap: {ex.Message}");
            if (ex.InnerException != null)
            {
                _logger.LogError($"Inner Exception: {ex.InnerException.Message}");
            }
            return StatusCode(500, new { error = "Failed to generate roadmap", details = ex.ToString() });
        }
    }


        [HttpGet("test-serialization")]
        public IActionResult TestSerialization()
        {
            var details = new CodingChallengeDetails
            {
                Description = "Test Description",
                InputFormat = "Test Input",
                OutputFormat = "Test Output",
                Constraints = "Test Constraints",
                Examples = new List<DTOs.TestCase>
                {
                    new DTOs.TestCase { Input = "In", Output = "Out", Explanation = "Exp" }
                }
            };
            return Ok(details);
        }
    }

