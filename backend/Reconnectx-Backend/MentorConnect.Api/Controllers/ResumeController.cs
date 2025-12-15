using Microsoft.AspNetCore.Mvc;
using MentorConnect.Api.Services;
using MentorConnect.Api.DTOs;
using UglyToad.PdfPig;

namespace MentorConnect.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ResumeController : ControllerBase
{
    private readonly GeminiAiService _geminiService;
    private readonly ILogger<ResumeController> _logger;

    public ResumeController(GeminiAiService geminiService, ILogger<ResumeController> logger)
    {
        _geminiService = geminiService;
        _logger = logger;
    }

    [HttpPost("parse")]
    public async Task<ActionResult<ResumeRoadmapProfileDto>> ParseResume(IFormFile file)
    {
        if (file == null || file.Length == 0)
        {
            return BadRequest(new { error = "No file uploaded." });
        }

        if (!file.ContentType.Equals("application/pdf", StringComparison.OrdinalIgnoreCase))
        {
            return BadRequest(new { error = "Only PDF files are supported." });
        }

        try
        {
            string resumeText = string.Empty;

            using (var stream = file.OpenReadStream())
            using (var document = PdfDocument.Open(stream))
            {
                foreach (var page in document.GetPages())
                {
                    resumeText += page.Text + " ";
                }
            }

            if (string.IsNullOrWhiteSpace(resumeText))
            {
                return BadRequest(new { error = "Could not extract text from the PDF. Please ensure it is a text-based PDF, not a scanned image." });
            }

            var profile = await _geminiService.AnalyzeResumeForRoadmapAsync(resumeText);
            return Ok(profile);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error parsing resume");
            return StatusCode(500, new { error = "An error occurred while parsing the resume." });
        }
    }

    [HttpPost("parse-structured")]
    public async Task<ActionResult<string>> ParseResumeStructured(IFormFile file)
    {
        if (file == null || file.Length == 0) return BadRequest(new { error = "No file uploaded." });
        if (!file.ContentType.Equals("application/pdf", StringComparison.OrdinalIgnoreCase)) return BadRequest(new { error = "Only PDF files are supported." });

        try
        {
            string resumeText = string.Empty;
            using (var stream = file.OpenReadStream())
            using (var document = PdfDocument.Open(stream))
            {
                foreach (var page in document.GetPages())
                {
                    resumeText += page.Text + " ";
                }
            }

            if (string.IsNullOrWhiteSpace(resumeText)) return BadRequest(new { error = "Could not extract text from PDF." });

            var json = await _geminiService.ParseResumeToStructureAsync(resumeText);
            return Ok(json); // Returns raw JSON string
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error parsing resume structured");
            return StatusCode(500, new { error = "An error occurred." });
        }
    }

    [HttpPost("enhance")]
    public async Task<ActionResult<string>> EnhanceSection([FromBody] EnhanceRequest request)
    {
        try
        {
            var result = await _geminiService.EnhanceResumeSectionAsync(request.Content, request.Instruction, request.TargetRole);
            return Ok(new { enhancedContent = result });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error enhancing section");
            return StatusCode(500, new { error = "An error occurred." });
        }
    }

    public class EnhanceRequest
    {
        public string Content { get; set; } = string.Empty;
        public string Instruction { get; set; } = string.Empty;
        public string TargetRole { get; set; } = string.Empty;
    }

}
