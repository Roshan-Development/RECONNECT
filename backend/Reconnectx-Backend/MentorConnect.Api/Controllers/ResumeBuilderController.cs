// Controllers/ResumeBuilderController.cs
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MentorConnect.Api.DTOs.ResumeBuilder;
using MentorConnect.Api.Services;

namespace MentorConnect.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class ResumeBuilderController : ControllerBase
{
    private readonly ResumeBuilderService _resumeBuilderService;
    private readonly ILogger<ResumeBuilderController> _logger;

    public ResumeBuilderController(
        ResumeBuilderService resumeBuilderService,
        ILogger<ResumeBuilderController> logger)
    {
        _resumeBuilderService = resumeBuilderService;
        _logger = logger;
    }

    /// <summary>
    /// Generate or update full resume from structured data.
    /// Enforces 6-section structure with auto-completion.
    /// </summary>
    [HttpPost("generate")]
    public async Task<IActionResult> GenerateResume([FromBody] GenerateResumeRequest request)
    {
        try
        {
            var resumeText = await _resumeBuilderService.GenerateFullResumeAsync(request.ResumeData);
            
            return Ok(new GenerateResumeResponse
            {
                ResumeText = resumeText
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error generating resume");
            return StatusCode(500, new { error = "Failed to generate resume", details = ex.Message });
        }
    }

    /// <summary>
    /// Enhance a single field with AI improvements.
    /// Returns only the enhanced text.
    /// </summary>
    [HttpPost("enhance-field")]
    public async Task<IActionResult> EnhanceField([FromBody] EnhanceFieldRequest request)
    {
        try
        {
            if (string.IsNullOrWhiteSpace(request.FieldText))
            {
                return BadRequest(new { error = "Field text is required" });
            }

            var enhancedText = await _resumeBuilderService.EnhanceFieldAsync(
                request.FieldText,
                request.TargetRole
            );
            
            return Ok(new EnhanceFieldResponse
            {
                EnhancedText = enhancedText
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error enhancing field");
            return StatusCode(500, new { error = "Failed to enhance field", details = ex.Message });
        }
    }

    /// <summary>
    /// Fill/expand brief input (2+ words) into a complete, action-driven resume line.
    /// Generates exactly 9-11 impactful words.
    /// </summary>
    [HttpPost("fill-field")]
    public async Task<IActionResult> FillField([FromBody] EnhanceFieldRequest request)
    {
        try
        {
            if (string.IsNullOrWhiteSpace(request.FieldText))
            {
                return BadRequest(new { error = "Field text is required" });
            }

            // Check minimum word count
            var wordCount = request.FieldText.Trim().Split(new[] { ' ', '\t', '\n' }, StringSplitOptions.RemoveEmptyEntries).Length;
            if (wordCount < 2)
            {
                return BadRequest(new { error = "Minimum 2 words required for fill" });
            }

            var filledText = await _resumeBuilderService.FillFieldAsync(
                request.FieldText,
                request.TargetRole
            );
            
            return Ok(new EnhanceFieldResponse
            {
                EnhancedText = filledText
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error filling field");
            return StatusCode(500, new { error = "Failed to fill field", details = ex.Message });
        }
    }

    /// <summary>
    /// Get empty resume template with structure.
    /// Useful for initializing the editor.
    /// </summary>
    [HttpGet("template")]
    public IActionResult GetTemplate()
    {
        var template = new ResumeData
        {
            Contact = new ContactInfo
            {
                FullName = "",
                Email = "",
                Phone = "",
                Location = "",
                LinkedIn = "",
                GitHub = "",
                Portfolio = ""
            },
            Academics = new AcademicInfo
            {
                Degree = "",
                College = "",
                Year = "",
                Score = "",
                Highlights = new List<string>()
            },
            Experience = new List<ExperienceEntry>
            {
                new ExperienceEntry
                {
                    Role = "",
                    Company = "",
                    Duration = "",
                    Bullets = new List<string> { "", "" }
                }
            },
            Projects = new List<ProjectEntry>
            {
                new ProjectEntry
                {
                    Name = "",
                    Tech = new List<string>(),
                    Bullets = new List<string> { "", "" }
                }
            },
            CodingProfiles = new List<CodingProfile>
            {
                new CodingProfile { Platform = "LeetCode", Username = "", Stat = "" },
                new CodingProfile { Platform = "CodeChef", Username = "", Stat = "" },
                new CodingProfile { Platform = "GitHub", Username = "", Stat = "" }
            },
            Achievements = new List<string> { "", "", "", "" },
            CustomSections = new List<CustomSection>()
        };

        return Ok(template);
    }
}
