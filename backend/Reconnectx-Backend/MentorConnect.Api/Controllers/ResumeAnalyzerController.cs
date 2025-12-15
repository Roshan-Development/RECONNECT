using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MentorConnect.Api.DTOs;
using MentorConnect.Api.Services;
using UglyToad.PdfPig;

namespace MentorConnect.Api.Controllers;

[ApiController]
[Route("api/resume")]
[Authorize]
public class ResumeAnalyzerController : ControllerBase
{
    private readonly GeminiAiService _geminiService;
    private readonly ILogger<ResumeAnalyzerController> _logger;

    public ResumeAnalyzerController(GeminiAiService geminiService, ILogger<ResumeAnalyzerController> logger)
    {
        _geminiService = geminiService;
        _logger = logger;
    }

    [HttpPost("analyze")]
    public async Task<ActionResult<ResumeAnalysisResponse>> AnalyzeResume([FromForm] ResumeAnalysisRequest request)
    {
        try
        {
            if (request.Resume == null || request.Resume.Length == 0)
            {
                return BadRequest(new { error = "No resume file uploaded." });
            }

            if (!request.Resume.ContentType.Equals("application/pdf", StringComparison.OrdinalIgnoreCase))
            {
                return BadRequest(new { error = "Only PDF files are supported." });
            }

            _logger.LogInformation($"Analyzing resume for role: {request.TargetRole}");

            string resumeText = string.Empty;
            using (var stream = request.Resume.OpenReadStream())
            using (var document = PdfDocument.Open(stream))
            {
                foreach (var page in document.GetPages())
                {
                    resumeText += page.Text + " ";
                }
            }

            if (string.IsNullOrWhiteSpace(resumeText))
            {
                _logger.LogWarning("PDF text extraction failed: Text is empty or whitespace.");
                return BadRequest(new { error = "Could not extract text from the PDF. Please ensure it is a text-based PDF." });
            }

            // Limit text length to avoid token limits (approx 10k chars is usually safe for resumes)
            if (resumeText.Length > 20000)
            {
                resumeText = resumeText.Substring(0, 20000);
            }

            var analysis = await _geminiService.AnalyzeResumeAsync(resumeText, request.TargetRole);
            return Ok(analysis);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error processing resume upload");
            return StatusCode(500, new { error = "An error occurred while analyzing the resume." });
        }
    }
}
