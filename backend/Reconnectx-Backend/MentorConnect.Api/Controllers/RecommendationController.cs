// Controllers/RecommendationController.cs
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
public class RecommendationController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly GeminiAiService _geminiService;
    private readonly ILogger<RecommendationController> _logger;

    public RecommendationController(
        AppDbContext context,
        GeminiAiService geminiService,
        ILogger<RecommendationController> logger)
    {
        _context = context;
        _geminiService = geminiService;
        _logger = logger;
    }

    private Guid GetCurrentUserId()
    {
        var userIdClaim = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;
        if (string.IsNullOrEmpty(userIdClaim) || !Guid.TryParse(userIdClaim, out var userId))
        {
            throw new UnauthorizedAccessException("Invalid user ID in token");
        }
        return userId;
    }

    /// <summary>
    /// Get AI-powered mentor recommendations for the current mentee
    /// </summary>
    /// <param name="limit">Number of recommendations to return (default: 5, max: 10)</param>
    /// <returns>List of recommended mentors with match scores and reasons</returns>
    [HttpGet("mentors")]
    public async Task<IActionResult> GetMentorRecommendations([FromQuery] int limit = 5)
    {
        try
        {
            var userId = GetCurrentUserId();

            // Verify user is a mentee
            var user = await _context.Users
                .Include(u => u.MenteeProfile)
                .FirstOrDefaultAsync(u => u.Id == userId);

            if (user == null)
            {
                return NotFound(new ErrorResponse { Error = "User not found" });
            }

            if (user.Role != UserRole.Mentee)
            {
                return BadRequest(new ErrorResponse { Error = "Only mentees can get recommendations" });
            }

            if (user.MenteeProfile == null)
            {
                return BadRequest(new ErrorResponse { Error = "Mentee profile not found. Please complete your profile first." });
            }

            // Validate limit
            limit = Math.Min(Math.Max(limit, 1), 10);

            // Get all approved mentors with their user info
            var mentors = await _context.Users
                .Include(u => u.MentorProfile)
                .Where(u => u.Role == UserRole.Mentor && 
                           u.MentorProfile != null && 
                           u.MentorProfile.IsApproved)
                .Select(u => new MentorWithUserDto
                {
                    MentorId = u.Id,
                    MentorName = u.FullName,
                    Headline = u.MentorProfile!.Headline,
                    Company = u.MentorProfile.Company,
                    Expertise = u.MentorProfile.ExpertiseCsv,
                    Bio = u.MentorProfile.Bio,
                    YearsExperience = u.MentorProfile.YearsExperience
                })
                .ToListAsync();

            if (!mentors.Any())
            {
                return Ok(new List<MentorRecommendationDto>());
            }

            _logger.LogInformation($"Getting recommendations for mentee {userId} from {mentors.Count} mentors");

            // Fetch recent search history
            var searchHistory = await _context.SearchHistories
                .Where(sh => sh.UserId == userId)
                .OrderByDescending(sh => sh.CreatedAt)
                .Take(20)
                .ToListAsync();

            // Fetch past feedback given by mentee
            var feedbackHistory = await _context.Feedbacks
                .Where(f => f.FromUserId == userId && f.RoleOfAuthor == FeedbackAuthorRole.Mentee)
                .OrderByDescending(f => f.CreatedAt)
                .Take(20)
                .ToListAsync();

            // Get AI recommendations
            var aiRecommendations = await _geminiService.GetRecommendedMentors(
                user.MenteeProfile,
                mentors,
                feedbackHistory,
                searchHistory,
                limit
            );

            // Build full DTOs with mentor details
            var recommendations = new List<MentorRecommendationDto>();
            var processedMentorIds = new HashSet<Guid>();

            foreach (var aiRec in aiRecommendations)
            {
                if (!Guid.TryParse(aiRec.MentorId, out var mentorId))
                {
                    _logger.LogWarning($"Invalid mentor ID in recommendation: {aiRec.MentorId}");
                    continue;
                }

                // Prevent duplicates
                if (processedMentorIds.Contains(mentorId))
                {
                    continue;
                }
                processedMentorIds.Add(mentorId);

                var mentor = await _context.Users
                    .Include(u => u.MentorProfile)
                    .FirstOrDefaultAsync(u => u.Id == mentorId);

                if (mentor?.MentorProfile == null)
                {
                    _logger.LogWarning($"Mentor not found: {mentorId}");
                    continue;
                }

                // Verify name match to prevent hallucinations
                if (!string.IsNullOrEmpty(aiRec.MentorName) && 
                    !mentor.FullName.Contains(aiRec.MentorName.Split(' ')[0], StringComparison.OrdinalIgnoreCase))
                {
                    _logger.LogWarning($"AI returned mismatching name for ID {mentorId}. AI: {aiRec.MentorName}, DB: {mentor.FullName}");
                    // We still use the DB mentor, but we might want to be careful about the reason.
                    // For now, we'll assume the ID is correct and the name might just be a variation, 
                    // but logging it helps debugging.
                }

                // Sanitize the AI-generated reason to remove ANY mentor name references
                // This ensures the "Why this match?" text never shows wrong names
                string sanitizedReason = aiRec.Reason ?? string.Empty;
                if (!string.IsNullOrEmpty(sanitizedReason))
                {
                    // Replace AI-mentioned name with generic reference
                    if (!string.IsNullOrEmpty(aiRec.MentorName))
                    {
                        // Handle full name
                        sanitizedReason = sanitizedReason.Replace(aiRec.MentorName, "This mentor");
                        
                        // Handle first name with possessive
                        var firstName = aiRec.MentorName.Split(' ').First();
                        if (firstName.Length > 2)
                        {
                            sanitizedReason = System.Text.RegularExpressions.Regex.Replace(
                                sanitizedReason, 
                                $@"\b{System.Text.RegularExpressions.Regex.Escape(firstName)}'s\b", 
                                "Their", 
                                System.Text.RegularExpressions.RegexOptions.IgnoreCase);
                            sanitizedReason = System.Text.RegularExpressions.Regex.Replace(
                                sanitizedReason, 
                                $@"\b{System.Text.RegularExpressions.Regex.Escape(firstName)}\b", 
                                "This mentor", 
                                System.Text.RegularExpressions.RegexOptions.IgnoreCase);
                        }
                    }

                    // EXTRA SAFETY: Also check ALL mentor first names to catch hallucinated names
                    foreach (var m in mentors)
                    {
                        var otherFirstName = m.MentorName.Split(' ').FirstOrDefault() ?? "";
                        // Skip if this is the current mentor's name or too short
                        if (otherFirstName.Length <= 2 || 
                            mentor.FullName.Contains(otherFirstName, StringComparison.OrdinalIgnoreCase))
                        {
                            continue;
                        }

                        // Replace any other mentor's name found in the reason
                        sanitizedReason = System.Text.RegularExpressions.Regex.Replace(
                            sanitizedReason, 
                            $@"\b{System.Text.RegularExpressions.Regex.Escape(otherFirstName)}'s\b", 
                            "Their", 
                            System.Text.RegularExpressions.RegexOptions.IgnoreCase);
                        sanitizedReason = System.Text.RegularExpressions.Regex.Replace(
                            sanitizedReason, 
                            $@"\b{System.Text.RegularExpressions.Regex.Escape(otherFirstName)}\b", 
                            "This mentor", 
                            System.Text.RegularExpressions.RegexOptions.IgnoreCase);
                    }
                }

                recommendations.Add(new MentorRecommendationDto
                {
                    MentorId = mentor.Id,
                    MentorName = mentor.FullName,
                    Headline = mentor.MentorProfile.Headline,
                    Company = mentor.MentorProfile.Company,
                    Expertise = mentor.MentorProfile.ExpertiseCsv,
                    ProfileImageUrl = mentor.ProfileImageUrl,
                    YearsExperience = mentor.MentorProfile.YearsExperience,
                    PricePerSession = mentor.MentorProfile.PricePerSession,
                    MatchScore = Math.Clamp(aiRec.MatchScore, 0, 100),
                    MatchReason = sanitizedReason,
                    Bio = mentor.MentorProfile.Bio
                });
            }

            _logger.LogInformation($"Returning {recommendations.Count} recommendations");

            return Ok(recommendations);
        }
        catch (UnauthorizedAccessException ex)
        {
            return Unauthorized(new ErrorResponse { Error = ex.Message });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting mentor recommendations");
            return StatusCode(500, new ErrorResponse 
            { 
                Error = "Failed to get recommendations", 
                Details = ex.Message 
            });
        }
    }
}
